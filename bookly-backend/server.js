require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = process.env.BOOKLY_DB_FILE || path.join(__dirname, 'db.json');

// Gizli anahtar koda gömülmez. .env içinde yoksa her açılışta rastgele üretilir
// (bu durumda sunucu yeniden başlayınca eski oturumlar geçersiz olur).
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.JWT_SECRET) {
  console.warn('[uyarı] JWT_SECRET tanımlı değil; geçici bir anahtar üretildi. Kalıcı olması için .env dosyasına ekleyin.');
}

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'claude-haiku-5-5';
const ANTHROPIC_BASE_URL = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';

app.use(cors());
app.use(express.json({ limit: '200kb' }));

/** Bugünden gün sayısı kadar ileri/geri tarihi YYYY-MM-DD olarak verir (demo randevuları hep güncel kalsın). */
function dayOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// BAŞLANGIÇ VERİSİ (demo hesapları: hasan.gunes@gmail.com / 123456, owner@nordatelier.com / 123456, admin@bookly.com / admin123)
const initialData = {
  users: [
    {
      id: 'usr-1',
      name: 'Hasan Güneş',
      email: 'hasan.gunes@gmail.com',
      passwordHash: bcrypt.hashSync('123456', 8),
      role: 'customer',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
      interests: ['hair', 'spa', 'workshop'],
      loyaltyPoints: 240,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-owner-1',
      name: 'Kemal Nord',
      email: 'owner@nordatelier.com',
      passwordHash: bcrypt.hashSync('123456', 8),
      role: 'business_owner',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
      interests: ['hair'],
      linkedBusinessId: '1',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-admin-1',
      name: 'Sistem Yöneticisi',
      email: 'admin@bookly.com',
      passwordHash: bcrypt.hashSync('admin123', 8),
      role: 'admin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face',
      interests: ['all'],
      createdAt: new Date().toISOString(),
    },
  ],
  appointments: [
    {
      id: 'apt-1',
      userId: 'usr-1',
      businessId: '1',
      businessName: 'Nord Atelier Kuaför & Tasarım',
      businessImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop',
      serviceName: 'Premium Saç Kesimi & Tasarım',
      price: 550,
      date: dayOffset(-1),
      timeSlot: '14:00',
      status: 'completed',
      paymentMethod: 'credit_card',
      staffMemberName: 'Can Özkan',
      personCount: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt-2',
      userId: 'usr-1',
      businessId: '2',
      businessName: 'Lumen Yoga & Wellness Studio',
      businessImage: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&h=500&fit=crop',
      serviceName: 'Birebir Hatha Yoga Seansı (60 dk)',
      price: 600,
      date: dayOffset(1),
      timeSlot: '16:00',
      status: 'confirmed',
      paymentMethod: 'apple_pay',
      staffMemberName: 'Elif Doğan',
      personCount: 1,
      createdAt: new Date().toISOString(),
    },
  ],
  favorites: {
    'usr-1': ['1', '4', '6'],
  },
  giftCards: [
    {
      id: 'gc-1',
      senderName: 'Hasan Güneş',
      recipientName: 'Zeynep Kaya',
      recipientEmail: 'zeynep.kaya@gmail.com',
      amount: 500,
      message: 'Doğum günün kutlu olsun canım! Keyifli bir spa seansı senin olsun 🌸',
      code: 'GIFT-ZYNP-500',
      createdAt: new Date().toISOString(),
    },
  ],
};

function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return structuredClone(initialData);
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    console.error('db.json okunamadı, başlangıç verisi kullanılıyor:', e.message);
    return structuredClone(initialData);
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user, extra = {}) {
  const { passwordHash, ...safe } = user;
  return { ...safe, isLoggedIn: true, ...extra };
}

// -------------------------------------------------------------
// YETKİLENDİRME
// -------------------------------------------------------------

/** Authorization: Bearer <token> başlığını doğrular, req.auth'a kullanıcıyı koyar. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Bu işlem için giriş yapmalısınız.' });
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Oturum süresi doldu, lütfen tekrar giriş yapın.' });
  }
}

/** Müşteri randevuyu başlangıcından en az 2 saat önceye kadar iptal edebilir veya erteleyebilir (Kullanım Koşulları). */
const FREE_CHANGE_MS = 2 * 60 * 60 * 1000;
function startsAt(apt) {
  return new Date(`${apt.date}T${apt.timeSlot || '00:00'}:00`);
}
function tooLateForCustomer(auth, apt) {
  if (auth.role === 'admin' || auth.role === 'business_owner') return false;
  return startsAt(apt).getTime() - Date.now() < FREE_CHANGE_MS;
}

/** Randevuyu görme/değiştirme yetkisi: sahibi, ilgili işletmenin sahibi veya admin. */
function canAccessAppointment(auth, apt, db) {
  if (auth.role === 'admin') return true;
  if (apt.userId === auth.id) return true;
  if (auth.role === 'business_owner') {
    const owner = db.users.find((u) => u.id === auth.id);
    return owner && owner.linkedBusinessId === apt.businessId;
  }
  return false;
}

// -------------------------------------------------------------
// AUTH
// -------------------------------------------------------------

// Kayıt: kimse kendini admin olarak kaydedemez.
const SELF_SERVICE_ROLES = ['customer', 'business_owner'];

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'customer', interests = [], linkedBusinessId } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'İsim, e-posta ve şifre zorunludur.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Şifre en az 6 karakter olmalıdır.' });
  }
  if (!SELF_SERVICE_ROLES.includes(role)) {
    return res.status(403).json({ error: 'Bu rolle kayıt olunamaz.' });
  }

  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'Bu e-posta adresi ile kayıtlı bir hesap zaten var.' });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    passwordHash: bcrypt.hashSync(String(password), 10),
    role,
    avatarUrl: '',
    interests: interests.length > 0 ? interests : ['hair', 'spa'],
    loyaltyPoints: 100,
    linkedBusinessId: role === 'business_owner' ? linkedBusinessId : undefined,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({
    message: 'Hesabınız oluşturuldu. Hoş geldiniz!',
    token: signToken(newUser),
    user: publicUser(newUser, { authProvider: 'email' }),
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'E-posta ve şifre gereklidir.' });

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || !user.passwordHash || !bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
  }

  res.json({ message: 'Giriş başarılı.', token: signToken(user), user: publicUser(user, { authProvider: 'email' }) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.auth.id);
  if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  res.json({ user: publicUser(user) });
});

// Not: Gerçek Google girişi bir Google OAuth istemci kimliği gerektirir. Bu proje kapsamında
// "Google ile giriş" demo hesabıyla simüle edilir; bu uç nokta kasıtlı olarak kaldırıldı,
// çünkü doğrulamasız haliyle herkes istediği e-postayla oturum açabiliyordu.

// -------------------------------------------------------------
// RANDEVULAR
// -------------------------------------------------------------

app.get('/api/appointments', requireAuth, (req, res) => {
  const db = readDb();
  res.json((db.appointments || []).filter((a) => canAccessAppointment(req.auth, a, db)));
});

app.post('/api/appointments', requireAuth, (req, res) => {
  const {
    id,
    businessId,
    businessName,
    businessImage,
    serviceName,
    price,
    date,
    timeSlot,
    paymentMethod = 'credit_card',
    staffMemberName,
    personCount = 1,
    couponCode,
    discountAmount = 0,
  } = req.body || {};

  if (!businessId || !serviceName || !date || !timeSlot || typeof price !== 'number') {
    return res.status(400).json({ error: 'Randevu bilgileri eksik.' });
  }

  const db = readDb();
  const isConflict = db.appointments.some(
    (a) => a.businessId === businessId && a.date === date && a.timeSlot === timeSlot && a.status !== 'cancelled'
  );
  if (isConflict) {
    return res.status(409).json({ error: 'Bu saat dilimi az önce doldu. Lütfen başka bir saat seçiniz.' });
  }

  const newApt = {
    id: id || `apt-${Date.now()}`,
    userId: req.auth.id, // istemcinin gönderdiği userId'ye güvenilmez
    businessId,
    businessName,
    businessImage,
    serviceName,
    price: Math.max(0, price),
    date,
    timeSlot,
    status: 'confirmed',
    paymentMethod,
    staffMemberName: staffMemberName || 'İlk Müsait Uzman',
    personCount,
    couponCode,
    discountAmount,
    createdAt: new Date().toISOString(),
  };
  db.appointments.unshift(newApt);

  const user = db.users.find((u) => u.id === req.auth.id);
  if (user) user.loyaltyPoints = (user.loyaltyPoints || 0) + 30;
  writeDb(db);

  res.status(201).json({ message: 'Randevu kaydedildi.', appointment: newApt });
});

app.put('/api/appointments/:id/reschedule', requireAuth, (req, res) => {
  const { date, timeSlot } = req.body || {};
  const db = readDb();
  const apt = db.appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: 'Randevu bulunamadı.' });
  if (!canAccessAppointment(req.auth, apt, db)) return res.status(403).json({ error: 'Bu randevu üzerinde yetkiniz yok.' });
  if (tooLateForCustomer(req.auth, apt)) {
    return res.status(409).json({ error: 'Randevuya 2 saatten az kaldığı için uygulamadan ertelenemez. Lütfen işletmeyle iletişime geçin.' });
  }

  const isConflict = db.appointments.some(
    (a) => a.id !== apt.id && a.businessId === apt.businessId && a.date === date && a.timeSlot === timeSlot && a.status !== 'cancelled'
  );
  if (isConflict) return res.status(409).json({ error: 'Seçtiğiniz yeni saat dilimi az önce doldu.' });

  apt.date = date;
  apt.timeSlot = timeSlot;
  apt.status = 'confirmed';
  writeDb(db);
  res.json({ message: 'Randevu yeni tarihe taşındı.', appointment: apt });
});

app.delete('/api/appointments/:id', requireAuth, (req, res) => {
  const db = readDb();
  const apt = db.appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: 'Randevu bulunamadı.' });
  if (!canAccessAppointment(req.auth, apt, db)) return res.status(403).json({ error: 'Bu randevu üzerinde yetkiniz yok.' });
  if (tooLateForCustomer(req.auth, apt)) {
    return res.status(409).json({ error: 'Randevuya 2 saatten az kaldığı için uygulamadan iptal edilemez. Lütfen işletmeyle iletişime geçin.' });
  }

  apt.status = 'cancelled';
  writeDb(db);
  res.json({ message: 'Randevu iptal edildi.', appointment: apt });
});

/** İşletme sahibi (yalnızca kendi işletmesinin) ya da admin randevu durumunu günceller. */
app.put('/api/owner/appointments/:id/status', requireAuth, (req, res) => {
  const { status } = req.body || {};
  if (!['confirmed', 'completed', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Geçersiz durum.' });
  if (!['business_owner', 'admin'].includes(req.auth.role)) return res.status(403).json({ error: 'Bu işlem işletme sahiplerine özeldir.' });
  const db = readDb();
  const apt = db.appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: 'Randevu bulunamadı.' });
  if (!canAccessAppointment(req.auth, apt, db)) return res.status(403).json({ error: 'Bu randevu sizin işletmenize ait değil.' });
  apt.status = status;
  writeDb(db);
  res.json({ message: 'Randevu durumu güncellendi.', appointment: apt });
});

// -------------------------------------------------------------
// İŞLETME DOĞRULAMA (admin)
// -------------------------------------------------------------

/** Admin kararları: { işletmeId: 'approved' | 'rejected' | 'pending' }. Herkes okuyabilir, vitrin buna göre süzülür. */
app.get('/api/businesses/verification', (req, res) => {
  const db = readDb();
  res.json(db.businessVerification || {});
});

app.put('/api/admin/businesses/:id/verification', requireAuth, (req, res) => {
  if (req.auth.role !== 'admin') return res.status(403).json({ error: 'Bu işlem yalnızca yöneticiye açıktır.' });
  const { status } = req.body || {};
  if (!['approved', 'rejected', 'pending'].includes(status)) return res.status(400).json({ error: 'Geçersiz durum.' });
  const db = readDb();
  db.businessVerification = { ...(db.businessVerification || {}), [req.params.id]: status };
  writeDb(db);
  res.json({ message: 'İşletme durumu kaydedildi.', id: req.params.id, status });
});

// -------------------------------------------------------------
// HESAP SİLME (KVKK m.7)
// -------------------------------------------------------------

app.delete('/api/auth/me', requireAuth, (req, res) => {
  if (req.auth.role === 'admin') return res.status(403).json({ error: 'Yönetici hesabı buradan silinemez.' });
  const db = readDb();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== req.auth.id);
  if (db.users.length === before) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
  // Gelecekteki randevular iptal edilir; geçmiş kayıtlar işletmenin muhasebesi için kimliksizleştirilir.
  const now = Date.now();
  db.appointments = db.appointments.map((a) => {
    if (a.userId !== req.auth.id) return a;
    const future = startsAt(a).getTime() > now;
    return { ...a, userId: 'silinmis-kullanici', status: future && a.status === 'confirmed' ? 'cancelled' : a.status };
  });
  writeDb(db);
  res.json({ message: 'Hesabınız ve kişisel verileriniz silindi.' });
});

// -------------------------------------------------------------
// HEDİYE KARTLARI
// -------------------------------------------------------------

app.get('/api/loyalty/gift-cards', requireAuth, (req, res) => {
  const db = readDb();
  const me = db.users.find((u) => u.id === req.auth.id);
  res.json((db.giftCards || []).filter((g) => req.auth.role === 'admin' || g.senderName === me?.name));
});

app.post('/api/loyalty/gift-cards', requireAuth, (req, res) => {
  const { recipientName, recipientEmail, amount, message } = req.body || {};
  const value = Number(amount);
  if (!recipientName || !recipientEmail || !Number.isFinite(value) || value <= 0) {
    return res.status(400).json({ error: 'Alıcı bilgileri ve geçerli bir tutar gereklidir.' });
  }
  const db = readDb();
  const me = db.users.find((u) => u.id === req.auth.id);
  const newCard = {
    id: `gc-${Date.now()}`,
    senderName: me?.name || 'Bookly Kullanıcısı',
    recipientName,
    recipientEmail,
    amount: value,
    message,
    code: `GIFT-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${value}`,
    createdAt: new Date().toISOString(),
  };
  db.giftCards.unshift(newCard);
  writeDb(db);
  res.status(201).json({ message: 'Hediye kartı kaydedildi.', giftCard: newCard });
});

// -------------------------------------------------------------
// YAPAY ZEKÂ (Claude API)
// -------------------------------------------------------------

async function askClaude(system, userContent, maxTokens = 700) {
  const response = await fetch(`${ANTHROPIC_BASE_URL}/v1/messages`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userContent }],
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI isteği başarısız (${response.status}): ${detail.slice(0, 200)}`);
  }
  const data = await response.json();
  return (data.content || []).map((c) => c.text || '').join('').trim();
}

/** Modelin cevabındaki ilk JSON nesnesini ayıklar. */
function parseJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('AI cevabı JSON içermiyor.');
  return JSON.parse(text.slice(start, end + 1));
}

app.get('/api/ai/status', (req, res) => {
  res.json({ enabled: Boolean(ANTHROPIC_API_KEY), model: ANTHROPIC_API_KEY ? AI_MODEL : null });
});

/**
 * AI Concierge: kullanıcının doğal dil isteğini, istemcinin gönderdiği işletme listesiyle eşleştirir.
 * Model sadece listede olan işletme kimliklerini önerebilir; uydurma işletme dönmez.
 */
app.post('/api/ai/concierge', async (req, res) => {
  if (!ANTHROPIC_API_KEY) return res.status(503).json({ error: 'AI anahtarı tanımlı değil.', fallback: true });

  const { message, businesses = [], history = [] } = req.body || {};
  if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Mesaj gerekli.' });

  const catalog = businesses.slice(0, 80).map((b) => ({
    id: String(b.id),
    ad: b.name,
    kategori: b.category,
    konum: b.location,
    puan: b.rating,
    enUcuzHizmet: b.minPrice,
    hizmetler: (b.services || []).slice(0, 6),
  }));

  const system = [
    'Sen Bookly adlı Ankara merkezli randevu uygulamasının Türkçe konuşan asistanısın.',
    'Kullanıcının isteğini (hizmet, semt, bütçe, puan, zaman) anla ve SADECE verilen kataloktaki işletmelerden en uygun en fazla 3 tanesini öner.',
    'Katalogda uygun işletme yoksa bunu dürüstçe söyle ve boş liste döndür. Fiyat veya özellik uydurma.',
    'Cevabın yalnızca şu biçimde JSON olsun: {"reply": "kısa, samimi 1-3 cümle", "businessIds": ["id", ...]}',
  ].join(' ');

  const recent = history.slice(-6).map((h) => `${h.sender === 'user' ? 'Kullanıcı' : 'Asistan'}: ${h.text}`).join('\n');
  const content = `Katalog:\n${JSON.stringify(catalog)}\n\nÖnceki konuşma:\n${recent || '(yok)'}\n\nKullanıcının yeni mesajı: ${message}`;

  try {
    const result = parseJson(await askClaude(system, content));
    const known = new Set(catalog.map((c) => c.id));
    res.json({
      reply: String(result.reply || ''),
      businessIds: (result.businessIds || []).map(String).filter((id) => known.has(id)).slice(0, 3),
      model: AI_MODEL,
    });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'AI şu an cevap veremedi.', fallback: true });
  }
});

/** Yorum sentezi: bir işletmenin yorumlarından özet ve skorlar üretir. */
app.post('/api/ai/review-summary', async (req, res) => {
  if (!ANTHROPIC_API_KEY) return res.status(503).json({ error: 'AI anahtarı tanımlı değil.', fallback: true });
  const { businessName, reviews = [] } = req.body || {};
  if (!reviews.length) return res.status(400).json({ error: 'Yorum gerekli.' });

  const system =
    'Müşteri yorumlarını analiz eden bir asistansın. Yalnızca verilen yorumlara dayan, uydurma. ' +
    'Cevabın yalnızca şu JSON olsun: {"summary": "tek cümlelik Türkçe özet", "sentimentScore": 0-100 arası olumlu yorum oranı, ' +
    '"topStrengths": ["en fazla 3 kısa güçlü yön"], "concerns": ["en fazla 2 kısa şikâyet, yoksa boş"]}';
  const list = reviews.slice(0, 40).map((r, i) => `${i + 1}. (${r.rating}/5) ${r.comment}`).join('\n');

  try {
    const result = parseJson(await askClaude(system, `İşletme: ${businessName}\nYorumlar:\n${list}`, 500));
    res.json({ ...result, model: AI_MODEL, reviewCount: reviews.length });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'AI şu an cevap veremedi.', fallback: true });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', serverTime: new Date().toISOString(), ai: Boolean(ANTHROPIC_API_KEY) });
});

if (require.main === module) app.listen(PORT, '0.0.0.0', () => {
  console.log(`Bookly API çalışıyor: http://localhost:${PORT}`);
  console.log(ANTHROPIC_API_KEY ? `AI etkin (model: ${AI_MODEL})` : 'AI kapalı: .env dosyasına ANTHROPIC_API_KEY ekleyin (uygulama kural tabanlı moda düşer).');
});

module.exports = { app };
