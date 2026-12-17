import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Appointment,
  Business,
  BusinessLayoutConfig,
  ChatMessage,
  GiftCard,
  NotificationItem,
  PromoCoupon,
  Receipt,
  ReviewItem,
  UserProfile,
  UserRole,
  VerificationStatus,
  StaffMember,
  PaymentCard,
} from '@/types';
import {
  availableCoupons as initialCoupons,
  businesses as rawInitialBusinesses,
  currentUser as initialUser,
  initialChatMessages,
  initialGiftCards,
} from '@/data/mock';
import { getRelativeISODate, normalizeMockSlots } from '@/utils/dates';
import { loadStoredJSON, removeStoredKey, saveStoredJSON } from '@/utils/storage';
import { api, ApiError, checkHealth, NetworkError, setToken } from '@/utils/api';

const STORAGE_KEY = 'bookly_app_state_v2';

function buildInitialBusinesses(): Business[] {
  return rawInitialBusinesses.map((b) => ({
    ...b,
    isOpenForBooking: b.isOpenForBooking ?? true,
    availableSlots: normalizeMockSlots(b.availableSlots),
  }));
}

function buildInitialAppointments(): Appointment[] {
  const yesterday = getRelativeISODate(-1);
  const today = getRelativeISODate(0);
  return [
    {
      id: 'apt-1',
      businessId: '1',
      businessName: 'Nord Atelier Kuaför & Tasarım',
      businessImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop',
      serviceName: 'Premium Saç Kesimi & Tasarım',
      price: 550,
      date: yesterday,
      timeSlot: '14:00',
      status: 'completed',
      paymentMethod: 'credit_card',
      staffMemberName: 'Can Özkan',
      personCount: 1,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'apt-2',
      businessId: '2',
      businessName: 'Lumen Yoga & Wellness Studio',
      businessImage: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&h=500&fit=crop',
      serviceName: 'Birebir Hatha Yoga Seansı (60 dk)',
      price: 600,
      date: today,
      timeSlot: '16:00',
      status: 'confirmed',
      paymentMethod: 'apple_pay',
      staffMemberName: 'Elif Doğan',
      personCount: 1,
      createdAt: new Date().toISOString(),
    },
  ];
}

const INITIAL_PAYMENT_CARDS: PaymentCard[] = [
  {
    id: 'card-1',
    cardHolder: 'Hasan Güneş',
    cardNumber: '5400 1234 5678 4892',
    lastFourDigits: '4892',
    expiryMonth: '08',
    expiryYear: '28',
    cardType: 'mastercard',
    bankName: 'Garanti BBVA Bonus',
    isDefault: true,
  },
  {
    id: 'card-2',
    cardHolder: 'Hasan Güneş',
    cardNumber: '4543 9876 5432 1045',
    lastFourDigits: '1045',
    expiryMonth: '11',
    expiryYear: '29',
    cardType: 'visa',
    bankName: 'Türkiye İş Bankası Maximum',
    isDefault: false,
  },
];

const INITIAL_RECEIPTS: Receipt[] = [
  {
    id: 'rcp-101',
    appointmentId: 'apt-1',
    businessName: 'Nord Atelier Kuaför & Tasarım',
    serviceName: 'Premium Saç Kesimi & Tasarım',
    subtotal: 458.33,
    vat: 91.67,
    total: 550,
    paymentMethod: 'Garanti BBVA Bonus •••• 4892',
    transactionDate: `${getRelativeISODate(-1)} 14:00`,
    authCode: 'AUTH-9928174',
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    recipient: 'customer',
    title: 'Randevu Onaylandı',
    message: 'Lumen Yoga & Wellness randevunuz başarıyla oluşturuldu. Saat: 16:00',
    type: 'appointment_confirmed',
    timestamp: '15 dk önce',
    read: false,
  },
  {
    id: 'n2',
    recipient: 'customer',
    title: 'AI Kişiselleştirilmiş Tavsiye',
    message: 'İlgi alanlarınıza uygun yeni doğrulanmış stüdyolar keşfedildi.',
    type: 'ai_alert',
    timestamp: '1 saat önce',
    read: false,
  },
  {
    id: 'n3',
    recipient: 'business_owner',
    title: 'İşletme Doğrulama Bildirimi',
    message: 'Nord Atelier resmi belgeleri incelenip onaylanmıştır.',
    type: 'verification_update',
    timestamp: 'Dün',
    read: true,
  },
];

interface PersistedState {
  user: UserProfile;
  businesses: Business[];
  appointments: Appointment[];
  notifications: NotificationItem[];
  favorites: string[];
  chatMessages: ChatMessage[];
  receipts: Receipt[];
  giftCards: GiftCard[];
  paymentCards: PaymentCard[];
  loyaltyPoints: number;
  userInterests: string[];
  currentUserRole: UserRole;
  selectedBusinessId: string;
}

interface SignInExtra {
  city?: string;
  district?: string;
  phoneNumber?: string;
  linkedBusinessId?: string;
}

export interface AuthResult {
  ok: boolean;
  message: string;
  role?: UserRole;
  /** true ise sunucuya ulaşılamadı ve yerel demo moduyla devam edildi */
  offline?: boolean;
}

/** Sunucudaki kullanıcıyı uygulamanın kullanıcı modeline çevirir. */
function toUserProfile(u: any, fallbackInterests: string[]): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarUrl: u.avatarUrl || '',
    interests: u.interests?.length ? u.interests : fallbackInterests,
    loyaltyPoints: u.loyaltyPoints,
    isLoggedIn: true,
    authProvider: 'email',
    linkedBusinessId: u.linkedBusinessId,
    city: u.city || 'Ankara',
    district: u.district || 'Çankaya',
    phoneNumber: u.phoneNumber,
  };
}

interface BookingContextType {
  user: UserProfile;
  businesses: Business[];
  appointments: Appointment[];
  notifications: NotificationItem[];
  favorites: string[];
  chatMessages: ChatMessage[];
  receipts: Receipt[];
  giftCards: GiftCard[];
  availableCoupons: PromoCoupon[];
  paymentCards: PaymentCard[];
  loyaltyPoints: number;
  userInterests: string[];
  currentUserRole: UserRole;
  activeBusiness: Business;
  setActiveBusinessId: (id: string) => void;
  setUserInterests: (interests: string[]) => void;
  setCurrentUserRole: (role: UserRole) => void;
  toggleFavorite: (businessId: string) => void;
  sendChatMessage: (businessId: string, text: string) => void;
  addToCalendar: (appointmentId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  spinLuckyWheel: () => { prize: string; points: number; coupon?: PromoCoupon };
  sendGiftCard: (params: { recipientName: string; recipientEmail: string; amount: number; message: string }) => GiftCard;
  validateCoupon: (code: string, amount: number) => { valid: boolean; discount: number; message: string };
  rescheduleAppointment: (appointmentId: string, newDate: string, newSlot: string) => { success: boolean; message: string };
  joinWaitlist: (businessId: string, date: string, slot: string) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, name?: string, role?: UserRole, extra?: SignInExtra) => void;
  /** Sunucu durumu: null = henüz kontrol edilmedi. */
  backendOnline: boolean | null;
  /** Randevular sunucudan çekilirken true (iskelet ekranı için) */
  appointmentsSyncing: boolean;
  aiEnabled: boolean;
  loginWithPassword: (email: string, password: string) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  registerAccount: (params: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'business_owner';
    extra?: SignInExtra;
  }) => Promise<AuthResult>;
  logout: () => void;
  updateUserProfile: (updatedFields: Partial<UserProfile>) => void;
  updateBusinessProfile: (businessId: string, updatedFields: Partial<Business>) => void;
  updateBusinessLayoutConfig: (businessId: string, layoutConfig: BusinessLayoutConfig) => void;
  addPaymentCard: (card: {
    cardHolder: string;
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cardType?: 'mastercard' | 'visa' | 'troy' | 'amex';
    bankName?: string;
  }) => void;
  removePaymentCard: (cardId: string) => void;
  setDefaultPaymentCard: (cardId: string) => void;
  bookAppointment: (params: {
    business: Business;
    serviceName: string;
    price: number;
    date: string;
    timeSlot: string;
    paymentMethod?: 'credit_card' | 'apple_pay' | 'pay_at_door';
    paymentCardLabel?: string;
    couponCode?: string;
    discountAmount?: number;
    staffMemberName?: string;
    personCount?: number;
  }) => { success: boolean; message: string; appointmentId?: string };
  cancelAppointment: (id: string) => void;
  completeAppointment: (id: string) => void;
  addReviewAndTriggerAI: (businessId: string, reviewText: string, rating: number, userName: string) => void;
  addBusinessService: (businessId: string, name: string, price: number, duration: number, desc: string) => void;
  removeBusinessService: (businessId: string, serviceId: string) => void;
  addBusinessStaff: (businessId: string, name: string, title: string, avatarUrl?: string) => void;
  removeBusinessStaff: (businessId: string, staffId: string) => void;
  addNewBusiness: (businessData: Partial<Business>) => Business;
  updateBusinessVerification: (businessId: string, status: VerificationStatus) => void;
  uploadBusinessDocument: (businessId: string, docName: string) => void;
  resetDemoData: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const persisted = loadStoredJSON<Partial<PersistedState> | null>(STORAGE_KEY, null);

  const [user, setUser] = useState<UserProfile>(persisted?.user || initialUser);
  const [businesses, setBusinesses] = useState<Business[]>(() => {
    if (persisted?.businesses && persisted.businesses.length > 0) {
      return persisted.businesses.map((b) => ({
        ...b,
        isOpenForBooking: b.isOpenForBooking ?? true,
        availableSlots: normalizeMockSlots(b.availableSlots),
      }));
    }
    return buildInitialBusinesses();
  });
  const [userInterests, setUserInterests] = useState<string[]>(persisted?.userInterests || initialUser.interests);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(persisted?.currentUserRole || 'customer');
  const [favorites, setFavorites] = useState<string[]>(persisted?.favorites || ['1', '4', '6']);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(persisted?.chatMessages || initialChatMessages);
  const [giftCards, setGiftCards] = useState<GiftCard[]>(persisted?.giftCards || initialGiftCards);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(persisted?.loyaltyPoints ?? 120);
  const [receipts, setReceipts] = useState<Receipt[]>(persisted?.receipts || INITIAL_RECEIPTS);
  const [paymentCards, setPaymentCards] = useState<PaymentCard[]>(persisted?.paymentCards || INITIAL_PAYMENT_CARDS);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(
    persisted?.selectedBusinessId || persisted?.user?.linkedBusinessId || '1'
  );
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    persisted?.appointments || buildInitialAppointments()
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    persisted?.notifications || INITIAL_NOTIFICATIONS
  );

  useEffect(() => {
    saveStoredJSON<PersistedState>(STORAGE_KEY, {
      user,
      businesses,
      appointments,
      notifications,
      favorites,
      chatMessages,
      receipts,
      giftCards,
      paymentCards,
      loyaltyPoints,
      userInterests,
      currentUserRole,
      selectedBusinessId,
    });
  }, [
    user,
    businesses,
    appointments,
    notifications,
    favorites,
    chatMessages,
    receipts,
    giftCards,
    paymentCards,
    loyaltyPoints,
    userInterests,
    currentUserRole,
    selectedBusinessId,
  ]);

  const activeBusiness = businesses.find((b) => b.id === selectedBusinessId) || businesses[0];
  const setActiveBusinessId = (id: string) => setSelectedBusinessId(id);

  const toggleFavorite = (businessId: string) => {
    setFavorites((prev) =>
      prev.includes(businessId) ? prev.filter((id) => id !== businessId) : [...prev, businessId]
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const validateCoupon = (code: string, amount: number) => {
    const clean = code.trim().toUpperCase();
    const found = initialCoupons.find((c) => c.code === clean);
    if (!found) {
      return { valid: false, discount: 0, message: 'Geçersiz kupon kodu.' };
    }
    if (found.minSpend && amount < found.minSpend) {
      return { valid: false, discount: 0, message: `Bu kupon en az ${found.minSpend} ₺ harcamalarda geçerlidir.` };
    }
    const discount = found.discountPercent
      ? Number(((amount * found.discountPercent) / 100).toFixed(2))
      : found.discountFlat || 0;
    return { valid: true, discount, message: `${found.description}` };
  };

  const spinLuckyWheel = () => {
    const prizes = [
      { prize: '+50 Bookly Sadakat Puanı', points: 50 },
      { prize: '%15 İndirim Kuponu (OGRENCI15)', points: 20, coupon: initialCoupons[1] },
      { prize: '+100 Bookly Sadakat Puanı', points: 100 },
      { prize: 'Ücretsiz Kahve & Saç Bakımı İkramı', points: 30 },
      { prize: '50 ₺ Hediye Çeki (BOOKLY50)', points: 40, coupon: initialCoupons[2] },
    ];
    const picked = prizes[Math.floor(Math.random() * prizes.length)];
    setLoyaltyPoints((prev) => prev + picked.points);

    const notif: NotificationItem = {
      id: `nw-${Date.now()}`,
      recipient: 'customer',
      title: 'Şans Çarkı Ödülü Kazandınız!',
      message: `Tebrikler! ${picked.prize} hesabınıza tanımlandı.`,
      type: 'ai_alert',
      timestamp: 'Şimdi',
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);

    return picked;
  };

  const sendGiftCard = ({
    recipientName,
    recipientEmail,
    amount,
    message,
  }: {
    recipientName: string;
    recipientEmail: string;
    amount: number;
    message: string;
  }) => {
    const newCard: GiftCard = {
      id: `gc-${Date.now()}`,
      senderName: user.name,
      recipientName,
      recipientEmail,
      amount,
      message,
      code: `GIFT-${Math.floor(1000 + Math.random() * 9000)}-${amount}`,
      createdAt: 'Bugün',
    };
    setGiftCards((prev) => [newCard, ...prev]);
    pushToServer('/api/loyalty/gift-cards', 'POST', { recipientName, recipientEmail, amount, message });

    const notif: NotificationItem = {
      id: `ngc-${Date.now()}`,
      recipient: 'customer',
      title: 'Hediye Kartı Gönderildi',
      message: `${recipientName} adına ${amount} ₺ değerindeki dijital hediye kartınız iletildi.`,
      type: 'ai_alert',
      timestamp: 'Şimdi',
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);
    return newCard;
  };

  const rescheduleAppointment = (appointmentId: string, newDate: string, newSlot: string) => {
    const targetApt = appointments.find((a) => a.id === appointmentId);
    if (!targetApt) return { success: false, message: 'Randevu bulunamadı.' };

    const isConflict = appointments.some(
      (a) =>
        a.id !== appointmentId &&
        a.businessId === targetApt.businessId &&
        a.date === newDate &&
        a.timeSlot === newSlot &&
        a.status !== 'cancelled'
    );

    if (isConflict) {
      return { success: false, message: 'Seçtiğiniz yeni saat dilimi az önce doldu.' };
    }

    const oldDate = targetApt.date;
    const oldSlot = targetApt.timeSlot;

    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, date: newDate, timeSlot: newSlot, status: 'confirmed' } : a))
    );
    pushToServer(`/api/appointments/${appointmentId}/reschedule`, 'PUT', { date: newDate, timeSlot: newSlot });

    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id !== targetApt.businessId) return b;
        const nextSlots = { ...b.availableSlots };
        if (oldDate && oldSlot) {
          const restored = Array.from(new Set([...(nextSlots[oldDate] || []), oldSlot])).sort();
          nextSlots[oldDate] = restored;
        }
        if (nextSlots[newDate]) {
          nextSlots[newDate] = nextSlots[newDate].filter((s) => s !== newSlot);
        }
        return { ...b, availableSlots: nextSlots };
      })
    );

    const notif: NotificationItem = {
      id: `nr-${Date.now()}`,
      recipient: 'customer',
      title: 'Randevu Tarihiniz Güncellendi',
      message: `${targetApt.businessName} randevunuz ${newDate} saat ${newSlot} olarak yeniden planlandı.`,
      type: 'appointment_confirmed',
      timestamp: 'Şimdi',
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true, message: 'Randevunuz başarıyla yeni saate taşındı.' };
  };

  const joinWaitlist = (businessId: string, date: string, slot: string) => {
    const targetBus = businesses.find((b) => b.id === businessId);
    const busName = targetBus ? targetBus.name : 'İşletme';
    const notif: NotificationItem = {
      id: `nwl-${Date.now()}`,
      recipient: 'customer',
      title: 'Bekleme Listesine Eklendiniz',
      message: `${busName} için ${date} ${slot} saatinde boşluk oluşursa size öncelikli bildirim iletilecektir.`,
      type: 'ai_alert',
      timestamp: 'Şimdi',
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const sendChatMessage = (businessId: string, text: string) => {
    const targetBus = businesses.find((b) => b.id === businessId);
    const busName = targetBus ? targetBus.name : 'İşletme';
    const busImg = targetBus ? targetBus.imageUrl : 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=200&h=200&fit=crop';

    const userMsg: ChatMessage = {
      id: `cmsg-${Date.now()}`,
      businessId,
      businessName: busName,
      businessImage: busImg,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const replies = [
        `Merhaba! Sorunuz için teşekkür ederiz. Randevunuz öncesinde detayları özenle hazırlıyoruz.`,
        `Tabii ki, belirttiğiniz kriterler bizim için uygundur. Randevu saatinde sizi ağırlamaktan mutluluk duyarız`,
        `Bilgilendirme için teşekkürler! İşlem öncesinde özel talebinizi not aldık.`,
      ];
      const botReply: ChatMessage = {
        id: `cmsg-rep-${Date.now()}`,
        businessId,
        businessName: busName,
        businessImage: busImg,
        sender: 'business',
        text: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, botReply]);
    }, 900);
  };

  const addToCalendar = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, addedToCalendar: true } : a))
    );
  };

  const signInWithGoogle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const finalRole: UserRole = currentUserRole || 'customer';
    setUser({
      id: `usr-google-${Date.now()}`,
      name: 'Hasan Güneş',
      email: 'hasan.gunes@gmail.com',
      role: finalRole,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
      interests: userInterests,
      isLoggedIn: true,
      authProvider: 'google',
      linkedBusinessId: selectedBusinessId || '1',
      unreadNotifications: 1,
      city: 'Ankara',
      district: 'Çankaya',
      phoneNumber: '+90 (555) 345 67 89',
    });
  };

  const signInWithEmail = (email: string, name?: string, role?: UserRole, extra?: SignInExtra) => {
    const isEmailAdmin = email.toLowerCase().includes('admin') || role === 'admin';
    const isEmailOwner =
      email.toLowerCase().includes('isletme') ||
      email.toLowerCase().includes('owner') ||
      role === 'business_owner';
    const finalRole: UserRole = isEmailAdmin ? 'admin' : isEmailOwner ? 'business_owner' : 'customer';

    const targetBizId = extra?.linkedBusinessId || selectedBusinessId || '1';
    if (extra?.linkedBusinessId) {
      setSelectedBusinessId(extra.linkedBusinessId);
    }

    setCurrentUserRole(finalRole);
    setUser({
      id: `usr-${Date.now()}`,
      name: name || (isEmailAdmin ? 'Bookly Sistem Admini' : isEmailOwner ? 'İşletme Sahibi' : 'Hasan Güneş'),
      email,
      role: finalRole,
      avatarUrl: isEmailAdmin
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face'
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
      interests: userInterests,
      isLoggedIn: true,
      authProvider: 'email',
      linkedBusinessId: targetBizId,
      unreadNotifications: isEmailAdmin ? 3 : 1,
      city: extra?.city || 'Ankara',
      district: extra?.district || 'Çankaya',
      phoneNumber: extra?.phoneNumber || '+90 (555) 345 67 89',
    });
  };

  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [appointmentsSyncing, setAppointmentsSyncing] = useState(false);

  useEffect(() => {
    checkHealth().then(({ online, ai }) => {
      setBackendOnline(online);
      setAiEnabled(ai);
      if (!online) return;
      // Admin'in onay/askıya alma kararları sunucuda saklanır; vitrin buna göre güncellenir.
      api<Record<string, VerificationStatus>>('/api/businesses/verification', { auth: false })
        .then((map) =>
          setBusinesses((prev) =>
            prev.map((b) => (map[b.id] ? { ...b, verificationStatus: map[b.id], verified: map[b.id] === 'approved' } : b))
          )
        )
        .catch(() => {});
    });
  }, []);

  /** Sunucuya giriş yapıldıktan sonra kullanıcının randevularını sunucudan çeker. */
  const syncAppointmentsFromServer = async () => {
    setAppointmentsSyncing(true);
    try {
      const list = await api<Appointment[]>('/api/appointments');
      if (Array.isArray(list)) setAppointments(list);
    } catch {
      // senkronizasyon başarısızsa yerel liste kalır
    } finally {
      setAppointmentsSyncing(false);
    }
  };

  const applyServerSession = (token: string, serverUser: any) => {
    setToken(token);
    const profile = toUserProfile(serverUser, userInterests);
    setUser(profile);
    setCurrentUserRole(profile.role);
    if (profile.linkedBusinessId) setSelectedBusinessId(profile.linkedBusinessId);
    if (typeof serverUser.loyaltyPoints === 'number') setLoyaltyPoints(serverUser.loyaltyPoints);
    setBackendOnline(true);
    syncAppointmentsFromServer();
    return profile;
  };

  const loginWithPassword = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const res = await api<{ token: string; user: any; message: string }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      });
      const profile = applyServerSession(res.token, res.user);
      return { ok: true, message: res.message, role: profile.role };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.message };
      if (e instanceof NetworkError) {
        // Sunucu kapalı: sunumun aksamaması için yerel demo hesabıyla devam et.
        setBackendOnline(false);
        const lower = email.toLowerCase();
        const role: UserRole = lower.includes('admin') ? 'admin' : lower.includes('owner') || lower.includes('isletme') ? 'business_owner' : 'customer';
        signInWithEmail(email, undefined, role);
        return { ok: true, offline: true, role, message: 'Sunucuya ulaşılamadı, çevrimdışı demo modunda giriş yapıldı.' };
      }
      return { ok: false, message: 'Beklenmeyen bir hata oluştu.' };
    }
  };

  const registerAccount = async ({
    name,
    email,
    password,
    role,
    extra,
  }: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'business_owner';
    extra?: SignInExtra;
  }): Promise<AuthResult> => {
    try {
      const res = await api<{ token: string; user: any; message: string }>('/api/auth/register', {
        method: 'POST',
        body: { name, email, password, role, interests: userInterests, linkedBusinessId: extra?.linkedBusinessId },
        auth: false,
      });
      const profile = applyServerSession(res.token, { ...res.user, ...extra });
      return { ok: true, message: res.message, role: profile.role };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.message };
      if (e instanceof NetworkError) {
        setBackendOnline(false);
        signInWithEmail(email, name, role, extra);
        return { ok: true, offline: true, role, message: 'Sunucuya ulaşılamadı, hesap bu cihazda demo olarak açıldı.' };
      }
      return { ok: false, message: 'Beklenmeyen bir hata oluştu.' };
    }
  };

  /** Oturum varsa değişikliği sunucuya da yazar; çakışma olursa kullanıcıya bildirir. */
  const pushToServer = (path: string, method: string, body?: unknown, onConflict?: (msg: string) => void) => {
    if (!user.isLoggedIn || backendOnline === false) return;
    api(path, { method, body }).catch((e) => {
      if (e instanceof ApiError && e.status === 409 && onConflict) onConflict(e.message);
    });
  };

  /** KVKK: hesabı ve kişisel verileri sunucudan siler, sonra oturumu kapatır. */
  const deleteAccount = async (): Promise<AuthResult> => {
    try {
      const res = await api<{ message: string }>('/api/auth/me', { method: 'DELETE' });
      logout();
      return { ok: true, message: res.message };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.message };
      // Çevrimdışı demo: yalnızca bu cihazdaki veriler vardır, onları temizle.
      resetDemoData();
      logout();
      return { ok: true, offline: true, message: 'Bu cihazdaki demo verileriniz silindi.' };
    }
  };

  const logout = () => {
    setToken(null);
    setCurrentUserRole('customer');
    setUser({
      id: 'guest',
      name: 'Misafir Kullanıcı',
      email: '',
      role: 'customer',
      avatarUrl: '',
      interests: ['all'],
      isLoggedIn: false,
      authProvider: 'guest',
      city: 'Ankara',
      district: 'Çankaya',
    });
  };

  const updateUserProfile = (updatedFields: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updatedFields }));
  };

  const updateBusinessProfile = (businessId: string, updatedFields: Partial<Business>) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, ...updatedFields } : b))
    );
  };

  const updateBusinessLayoutConfig = (businessId: string, layoutConfig: BusinessLayoutConfig) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, layoutConfig } : b))
    );
  };

  const bookAppointment = ({
    business,
    serviceName,
    price,
    date,
    timeSlot,
    paymentMethod = 'credit_card',
    paymentCardLabel,
    couponCode,
    discountAmount = 0,
    staffMemberName = 'Fark Etmez / İlk Müsait Uzman',
    personCount = 1,
  }: {
    business: Business;
    serviceName: string;
    price: number;
    date: string;
    timeSlot: string;
    paymentMethod?: 'credit_card' | 'apple_pay' | 'pay_at_door';
    paymentCardLabel?: string;
    couponCode?: string;
    discountAmount?: number;
    staffMemberName?: string;
    personCount?: number;
  }) => {
    if (business.isOpenForBooking === false) {
      return {
        success: false,
        message: 'Bu işletme şu anda geçici olarak yeni randevu alımını durdurmuştur.',
      };
    }

    const isConflict = appointments.some(
      (a) =>
        a.businessId === business.id &&
        a.date === date &&
        a.timeSlot === timeSlot &&
        a.status !== 'cancelled'
    );

    if (isConflict) {
      return { success: false, message: 'Bu saat dilimi az önce doldu. Lütfen başka bir saat seçin.' };
    }

    const calculatedTotal = Math.max(0, price * personCount - discountAmount);
    const aptId = `apt-${Date.now()}`;
    const newAppointment: Appointment = {
      id: aptId,
      businessId: business.id,
      businessName: business.name,
      businessImage: business.imageUrl,
      serviceName: personCount > 1 ? `${serviceName} (${personCount} Kişi)` : serviceName,
      price: calculatedTotal,
      date,
      timeSlot,
      status: 'confirmed',
      paymentMethod,
      staffMemberName,
      personCount,
      couponCode,
      discountAmount,
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    setLoyaltyPoints((prev) => prev + 30);
    pushToServer('/api/appointments', 'POST', newAppointment, (msg) => {
      // Başka bir cihazdan aynı saat alınmışsa yerel randevuyu geri al
      setAppointments((prev) => prev.map((a) => (a.id === aptId ? { ...a, status: 'cancelled' } : a)));
      setNotifications((prev) => [
        { id: `nconf-${Date.now()}`, recipient: 'customer', title: 'Saat dolu', message: msg, type: 'appointment_cancelled', timestamp: 'Şimdi', read: false },
        ...prev,
      ]);
    });

    const newReceipt: Receipt = {
      id: `rcp-${Date.now()}`,
      appointmentId: aptId,
      businessName: business.name,
      serviceName: personCount > 1 ? `${serviceName} (${personCount} Kişi)` : serviceName,
      subtotal: Number((calculatedTotal * 0.8333).toFixed(2)),
      vat: Number((calculatedTotal * 0.1667).toFixed(2)),
      total: calculatedTotal,
      discountApplied: discountAmount,
      paymentMethod:
        paymentMethod === 'apple_pay'
          ? 'Apple Pay / Google Pay'
          : paymentMethod === 'pay_at_door'
          ? 'Hizmet Yerinde Ödeme'
          : paymentCardLabel || 'Kredi Kartı (MasterCard)',
      transactionDate: `${date} ${timeSlot}`,
      authCode: `AUTH-${Math.floor(1000000 + Math.random() * 9000000)}`,
    };
    setReceipts((prev) => [newReceipt, ...prev]);

    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === business.id && b.availableSlots[date]) {
          return {
            ...b,
            availableSlots: {
              ...b.availableSlots,
              [date]: b.availableSlots[date].filter((slot) => slot !== timeSlot),
            },
          };
        }
        return b;
      })
    );

    const cNotif: NotificationItem = {
      id: `nc-${Date.now()}`,
      recipient: 'customer',
      title: 'Randevunuz Onaylandı (+30 Puan Kazandınız)',
      message: `${business.name} randevunuz oluşturuldu (${date} ${timeSlot}). Uzman: ${staffMemberName}`,
      type: 'appointment_confirmed',
      timestamp: 'Şimdi',
      read: false,
    };
    const oNotif: NotificationItem = {
      id: `no-${Date.now() + 1}`,
      recipient: 'business_owner',
      title: 'Yeni Randevu Talebi',
      message: `${serviceName} (${personCount} Kişi) randevusu alındı: ${date} ${timeSlot}`,
      type: 'appointment_confirmed',
      timestamp: 'Şimdi',
      read: false,
    };

    setNotifications((prev) => [cNotif, oNotif, ...prev]);
    return { success: true, message: 'Randevu başarıyla oluşturuldu.', appointmentId: aptId };
  };

  const cancelAppointment = (id: string) => {
    const target = appointments.find((a) => a.id === id);
    if (currentUserRole === 'business_owner' || currentUserRole === 'admin') {
      pushToServer(`/api/owner/appointments/${id}/status`, 'PUT', { status: 'cancelled' });
    } else {
      pushToServer(`/api/appointments/${id}`, 'DELETE');
    }
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' } : apt))
    );

    if (target) {
      setBusinesses((prev) =>
        prev.map((b) => {
          if (b.id !== target.businessId) return b;
          const existing = b.availableSlots[target.date] || [];
          const restored = Array.from(new Set([...existing, target.timeSlot])).sort();
          return {
            ...b,
            availableSlots: {
              ...b.availableSlots,
              [target.date]: restored,
            },
          };
        })
      );

      const notif: NotificationItem = {
        id: `ncan-${Date.now()}`,
        recipient: 'customer',
        title: 'Randevu İptal Edildi',
        message: `${target.businessName} (${target.date} ${target.timeSlot}) randevunuz iptal edildi.`,
        type: 'appointment_cancelled',
        timestamp: 'Şimdi',
        read: false,
      };
      setNotifications((prev) => [notif, ...prev]);
    }
  };

  const completeAppointment = (id: string) => {
    const target = appointments.find((a) => a.id === id);
    pushToServer(`/api/owner/appointments/${id}/status`, 'PUT', { status: 'completed' });
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: 'completed' } : apt))
    );
    if (target) {
      const notif: NotificationItem = {
        id: `ncmp-${Date.now()}`,
        recipient: 'customer',
        title: 'Hizmet Tamamlandı',
        message: `${target.businessName} randevunuz tamamlandı! Deneyiminizi puanlayarak AI özetine katkı sağlayabilirsiniz.`,
        type: 'appointment_confirmed',
        timestamp: 'Şimdi',
        read: false,
      };
      setNotifications((prev) => [notif, ...prev]);
    }
  };

  const addReviewAndTriggerAI = (
    businessId: string,
    reviewText: string,
    rating: number,
    userName: string
  ) => {
    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      userName,
      source: 'bookly_internal',
      rating,
      date: 'Az önce',
      comment: reviewText,
    };

    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          const updatedReviews = [newReview, ...b.reviews];
          const newAvgRating = Number(
            ((b.rating * b.reviewCount + rating) / (b.reviewCount + 1)).toFixed(1)
          );
          const currentScore = b.aiSummaryDetail?.sentimentScore || 90;
          const newSentiment = Math.min(100, Math.max(70, currentScore + (rating >= 4 ? 1 : -3)));

          return {
            ...b,
            rating: newAvgRating,
            reviewCount: b.reviewCount + 1,
            reviews: updatedReviews,
            aiSummary: `Son kullanıcı deneyimi: "${reviewText.slice(0, 70)}..."`,
            aiSummaryDetail: {
              highlight: `Son kullanıcı değerlendirmeleriyle zenginleştirildi: ${reviewText.slice(0, 60)}...`,
              sentimentScore: newSentiment,
              qualityScore: Math.min(100, (b.aiSummaryDetail?.qualityScore || 90) + (rating === 5 ? 1 : 0)),
              priceTransparency: b.aiSummaryDetail?.priceTransparency || 'Çok Şeffaf',
              atmosphere: b.aiSummaryDetail?.atmosphere || 'Temiz ve düzenli stüdyo',
              topStrengths: b.aiSummaryDetail?.topStrengths || ['Hızlı servis', 'Güler yüzlü karşılama'],
              reviewSourceCount: {
                googleMaps: b.aiSummaryDetail?.reviewSourceCount.googleMaps || 200,
                booklyInternal: (b.aiSummaryDetail?.reviewSourceCount.booklyInternal || 10) + 1,
              },
            },
          };
        }
        return b;
      })
    );

    // AI anahtarı tanımlıysa, yorumların gerçek özeti Claude ile yeniden üretilir.
    if (aiEnabled) {
      const biz = businesses.find((b) => b.id === businessId);
      const reviews = [newReview, ...(biz?.reviews || [])].map((r) => ({ rating: r.rating, comment: r.comment }));
      api<{ summary: string; sentimentScore: number; topStrengths: string[] }>('/api/ai/review-summary', {
        method: 'POST',
        auth: false,
        body: { businessName: biz?.name, reviews },
      })
        .then((ai) =>
          setBusinesses((prev) =>
            prev.map((b) =>
              b.id === businessId && b.aiSummaryDetail
                ? {
                    ...b,
                    aiSummary: ai.summary || b.aiSummary,
                    aiSummaryDetail: {
                      ...b.aiSummaryDetail,
                      highlight: ai.summary || b.aiSummaryDetail.highlight,
                      sentimentScore: Math.round(ai.sentimentScore ?? b.aiSummaryDetail.sentimentScore),
                      topStrengths: ai.topStrengths?.length ? ai.topStrengths : b.aiSummaryDetail.topStrengths,
                    },
                  }
                : b
            )
          )
        )
        .catch(() => {
          // AI cevap vermezse yerel tahmin olduğu gibi kalır
        });
    }
  };

  const addBusinessService = (businessId: string, name: string, price: number, duration: number, desc: string) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          const newS = { id: `srv-${Date.now()}`, name, price, durationMinutes: duration, description: desc };
          return { ...b, services: [...b.services, newS] };
        }
        return b;
      })
    );
  };

  const removeBusinessService = (businessId: string, serviceId: string) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          return { ...b, services: b.services.filter((s) => s.id !== serviceId) };
        }
        return b;
      })
    );
  };

  const updateBusinessVerification = (businessId: string, status: VerificationStatus) => {
    if (currentUserRole === 'admin') pushToServer(`/api/admin/businesses/${businessId}/verification`, 'PUT', { status });
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId
          ? {
              ...b,
              verificationStatus: status,
              verified: status === 'approved',
            }
          : b
      )
    );
  };

  const uploadBusinessDocument = (businessId: string, docName: string) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          const newDoc = {
            id: `doc-${Date.now()}`,
            type: 'tax_plate' as const,
            name: docName,
            uploadDate: getRelativeISODate(0),
            fileUrl: '#',
            status: 'in_review' as const,
          };
          return {
            ...b,
            verificationStatus: 'pending' as const,
            documents: [...b.documents, newDoc],
          };
        }
        return b;
      })
    );
  };

  const addBusinessStaff = (businessId: string, name: string, title: string, avatarUrl?: string) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          const newStaff: StaffMember = {
            id: `stf-${Date.now()}`,
            name,
            title,
            avatarUrl:
              avatarUrl ||
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
            rating: 5.0,
          };
          const staffList = b.staffList || [];
          return { ...b, staffList: [...staffList, newStaff] };
        }
        return b;
      })
    );
  };

  const removeBusinessStaff = (businessId: string, staffId: string) => {
    setBusinesses((prev) =>
      prev.map((b) => {
        if (b.id === businessId) {
          const staffList = (b.staffList || []).filter((s) => s.id !== staffId);
          return { ...b, staffList };
        }
        return b;
      })
    );
  };

  const addNewBusiness = (data: Partial<Business>): Business => {
    const newId = String(Date.now());
    const newB: Business = {
      id: newId,
      name: data.name || 'Yeni İşletmem',
      location: data.location || 'Çankaya, Ankara',
      address: data.address || 'Kavaklıdere, Ankara',
      phone: data.phone || '+90 (555) 123 45 67',
      workingHours: data.workingHours || '09:00 - 20:00',
      aboutText: data.aboutText || 'Müşteri odaklı premium hizmet deneyimi.',
      rating: 5.0,
      reviewCount: 1,
      priceRange: data.priceRange || '₺₺₺',
      categoryId: data.categoryId || 'hair',
      imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop',
      aiSummary: 'Yeni açılan modern ve onaylı işletme.',
      verified: true,
      verificationStatus: 'approved',
      isOpenForBooking: true,
      documents: [],
      services: data.services || [
        { id: `srv-${Date.now()}`, name: 'Standart Hizmet', description: 'Temel uygulama', price: 500, durationMinutes: 45 },
      ],
      reviews: [],
      availableSlots: normalizeMockSlots(undefined),
      staffList: [
        {
          id: `stf-1`,
          name: user.name !== 'Misafir Kullanıcı' ? user.name : 'Baş Uzman',
          title: 'Baş Uzman / İşletmeci',
          avatarUrl:
            user.avatarUrl ||
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
          rating: 5.0,
        },
      ],
    };
    setBusinesses((prev) => [newB, ...prev]);
    setSelectedBusinessId(newId);
    return newB;
  };

  const addPaymentCard = (cardData: {
    cardHolder: string;
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cardType?: 'mastercard' | 'visa' | 'troy' | 'amex';
    bankName?: string;
  }) => {
    const rawNumber = cardData.cardNumber.replace(/\s+/g, '');
    const lastFour = rawNumber.slice(-4) || '1234';
    const isFirst = paymentCards.length === 0;

    let brand: 'mastercard' | 'visa' | 'troy' | 'amex' = cardData.cardType || 'mastercard';
    if (rawNumber.startsWith('4')) brand = 'visa';
    else if (rawNumber.startsWith('5')) brand = 'mastercard';
    else if (rawNumber.startsWith('9')) brand = 'troy';
    else if (rawNumber.startsWith('3')) brand = 'amex';

    const newCard: PaymentCard = {
      id: `card-${Date.now()}`,
      cardHolder: cardData.cardHolder || user.name || 'Kart Sahibi',
      cardNumber: cardData.cardNumber,
      lastFourDigits: lastFour,
      expiryMonth: cardData.expiryMonth || '12',
      expiryYear: cardData.expiryYear || '28',
      cardType: brand,
      bankName: cardData.bankName || 'Banka Kartı',
      isDefault: isFirst,
    };

    setPaymentCards((prev) => [...prev, newCard]);
  };

  const removePaymentCard = (cardId: string) => {
    setPaymentCards((prev) => {
      const remaining = prev.filter((c) => c.id !== cardId);
      if (remaining.length > 0 && !remaining.some((c) => c.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
  };

  const setDefaultPaymentCard = (cardId: string) => {
    setPaymentCards((prev) =>
      prev.map((c) => ({
        ...c,
        isDefault: c.id === cardId,
      }))
    );
  };

  const resetDemoData = () => {
    removeStoredKey(STORAGE_KEY);
    setUser(initialUser);
    setBusinesses(buildInitialBusinesses());
    setAppointments(buildInitialAppointments());
    setNotifications(INITIAL_NOTIFICATIONS);
    setFavorites(['1', '4', '6']);
    setChatMessages(initialChatMessages);
    setGiftCards(initialGiftCards);
    setLoyaltyPoints(120);
    setReceipts(INITIAL_RECEIPTS);
    setPaymentCards(INITIAL_PAYMENT_CARDS);
    setUserInterests(initialUser.interests);
    setCurrentUserRole('customer');
    setSelectedBusinessId('1');
  };

  return (
    <BookingContext.Provider
      value={{
        user,
        backendOnline,
        appointmentsSyncing,
        aiEnabled,
        loginWithPassword,
        registerAccount,
        deleteAccount,
        businesses,
        appointments,
        notifications,
        favorites,
        chatMessages,
        receipts,
        giftCards,
        availableCoupons: initialCoupons,
        paymentCards,
        loyaltyPoints,
        userInterests,
        currentUserRole,
        activeBusiness,
        setActiveBusinessId,
        setUserInterests,
        setCurrentUserRole,
        toggleFavorite,
        sendChatMessage,
        addToCalendar,
        markNotificationRead,
        markAllNotificationsRead,
        spinLuckyWheel,
        sendGiftCard,
        validateCoupon,
        rescheduleAppointment,
        joinWaitlist,
        signInWithGoogle,
        signInWithEmail,
        logout,
        updateUserProfile,
        updateBusinessProfile,
        updateBusinessLayoutConfig,
        addPaymentCard,
        removePaymentCard,
        setDefaultPaymentCard,
        bookAppointment,
        cancelAppointment,
        completeAppointment,
        addReviewAndTriggerAI,
        addBusinessService,
        removeBusinessService,
        addBusinessStaff,
        removeBusinessStaff,
        addNewBusiness,
        updateBusinessVerification,
        uploadBusinessDocument,
        resetDemoData,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within BookingProvider');
  return context;
}
