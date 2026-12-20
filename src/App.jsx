import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield, Bell, Lock, Unlock, Home, Users, Wallet, BookOpen, FileText,
  UtensilsCrossed, CalendarCheck, MessageSquareWarning, Package, Camera,
  UserCheck, AlertTriangle, Search, Plus, Edit3, Trash2, CheckCircle2,
  XCircle, Share2, Download, Printer, Send, Star, MapPin, Phone,
  ChevronRight, ChevronLeft, LogOut, Eye, Sparkles, Clock, Check,
  ThumbsUp, MessageSquare, Building2, Filter, QrCode, X
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, Legend
} from 'recharts';

// ============================================================================
// KONSTANTA & KUNCI PENYIMPANAN PERSISTEN (localStorage)
// ============================================================================
const STORAGE_KEYS = {
  KK: 'megantoro_kk_v1',
  KK_REQUESTS: 'megantoro_kk_requests_v1',
  SURAT: 'megantoro_surat_v1',
  JIMPITAN: 'megantoro_jimpitan_v1',
  KAS: 'megantoro_kas_v1',
  STORES: 'megantoro_stores_v1',
  ADUAN: 'megantoro_aduan_v1',
  RONDA_SCHEDULE: 'megantoro_ronda_schedule_v1',
  RONDA_LOGS: 'megantoro_ronda_logs_v1',
  ASSETS: 'megantoro_assets_v1',
  ASSET_LOANS: 'megantoro_asset_loans_v1',
  PANIC_LOGS: 'megantoro_panic_logs_v1',
  GALLERY: 'megantoro_gallery_v1',
  PENGURUS: 'megantoro_pengurus_v1',
  ANNOUNCEMENTS: 'megantoro_announcements_v1',
  ADMIN_AUTH: 'megantoro_admin_auth_v1'
};

const MAX_KK = 60;
const JIMPITAN_WEEKLY_AMOUNT = 5000;
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxXCeL5ceWIiWW9gHuKWcAP_lYUDcLEO41XOzKt31bT/dev';
const ADMIN_CREDENTIALS = {
  email: 'admin@megantoro.id',
  password: 'rt01rw02'
};

const EMERGENCY_CONTACTS = [
  { name: 'Ketua RT 01 RW 02', role: 'Koordinator Wilayah', wa: '6281234567890' },
  { name: 'Keamanan / Hansip RT', role: 'Respon Cepat Lingkungan', wa: '6281234567891' },
  { name: 'Polsek Kebonagung', role: 'Layanan Kepolisian Demak', wa: '6281234567892' },
  { name: 'Puskesmas Kebonagung', role: 'Ambulans & Medis Darurat', wa: '6281234567893' }
];

const formatIDR = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(num || 0));

const formatWA = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return digits;
};

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.error('Gagal membaca localStorage:', key, err);
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Gagal menyimpan localStorage:', key, err);
  }
};

// ============================================================================
// KONEKTOR GOOGLE APPS SCRIPT / GOOGLE SHEETS (OFFLINE-FIRST)
// ============================================================================
const fetchFromSheets = async () => {
  if (!GAS_WEB_APP_URL) return null;
  const res = await fetch(`${GAS_WEB_APP_URL}?action=getAll`, { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.ok || !json.data) throw new Error(json.error || 'Respons Sheets tidak valid');
  return json.data;
};

const postToSheets = async (body) => {
  if (!GAS_WEB_APP_URL) return false;
  await fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  });
  return true;
};

// ============================================================================
// DATA AWAL MINIMAL (TANPA NAMA FIKTIF WARGA - SIAP INPUT 60 KK RIIL)
// ============================================================================
const DEFAULT_PENGURUS = [
  {
    id: 'pg-1',
    name: 'Ketua RT 01 (Belum Diisi)',
    role: 'Ketua RT 01 RW 02',
    wa: '6281200000001',
    photo: ''
  },
  {
    id: 'pg-2',
    name: 'Sekretaris RT (Belum Diisi)',
    role: 'Sekretaris & Administrasi',
    wa: '6281200000002',
    photo: ''
  },
  {
    id: 'pg-3',
    name: 'Bendahara RT (Belum Diisi)',
    role: 'Bendahara Kas & Jimpitan',
    wa: '6281200000003',
    photo: ''
  }
];

const DEFAULT_RONDA_SCHEDULE = [
  { id: 'r-1', day: 'Senin', group: 'Regu A', members: 'Input warga Regu A di mode Admin', area: 'Pos Kamling Utara & Gang 1' },
  { id: 'r-2', day: 'Selasa', group: 'Regu B', members: 'Input warga Regu B di mode Admin', area: 'Pos Kamling Tengah & Gang 2' },
  { id: 'r-3', day: 'Rabu', group: 'Regu C', members: 'Input warga Regu C di mode Admin', area: 'Pos Kamling Selatan & Gang 3' },
  { id: 'r-4', day: 'Kamis', group: 'Regu D', members: 'Input warga Regu D di mode Admin', area: 'Perbatasan Desa Mijen' },
  { id: 'r-5', day: 'Jumat', group: 'Regu E', members: 'Input warga Regu E di mode Admin', area: 'Area Masjid & Balai RT' },
  { id: 'r-6', day: 'Sabtu', group: 'Regu F', members: 'Input warga Regu F di mode Admin', area: 'Seluruh Blok RT 01' },
  { id: 'r-7', day: 'Minggu', group: 'Regu G', members: 'Input warga Regu G di mode Admin', area: 'Patroli Berkala' }
];

const DEFAULT_ASSETS = [
  { id: 'as-1', name: 'Tenda Terop RT', category: 'Fasilitas Umum', qty: 2, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01 RW 02' },
  { id: 'as-2', name: 'Kursi Plastik Lipat', category: 'Fasilitas Umum', qty: 60, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01 RW 02' },
  { id: 'as-3', name: 'Sound System Portable', category: 'Kegiatan Warga', qty: 1, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01 RW 02' },
  { id: 'as-4', name: 'Alat Kebersihan & Fogging', category: 'Alat Kebersihan', qty: 4, condition: 'Rusak Ringan', status: 'Tersedia', ownership: 'Swadaya Warga' }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'Aktivasi Sistem MEGANTORO SMART',
    date: 'Desember 2026',
    content: 'Silakan Admin melengkapi data 60 Kepala Keluarga, jadwal ronda, dan gerai M-Food warga RT 01 RW 02.'
  }
];

// ============================================================================
// KOMPONEN UTAMA APLIKASI
// ============================================================================
export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);
  const welcomeAudioRef = React.useRef(null);
  const audioStartedRef = React.useRef(false);

  const stopWelcomeAudio = () => {
    try {
      if (welcomeAudioRef.current) {
        welcomeAudioRef.current.pause();
        welcomeAudioRef.current.currentTime = 0;
      }
    } catch (err) {
      console.error('Gagal menghentikan nada pembuka:', err);
    }
  };

  // Memutar murni nada pembuka /welcome.mp3 otomatis (tanpa suara orang/TTS)
  const playWelcomeAudio = (forceReplay = false) => {
    try {
      if (typeof window === 'undefined') return;
      if (!forceReplay && audioStartedRef.current) return;

      const audio = welcomeAudioRef.current || new Audio('/welcome.mp3');
      welcomeAudioRef.current = audio;
      audio.preload = 'auto';
      audio.currentTime = 0;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            audioStartedRef.current = true;
          })
          .catch(() => {
            // Menunggu sentuhan pertama pengguna jika autoplay diblokir browser HP
          });
      } else {
        audioStartedRef.current = true;
      }
    } catch (err) {
      console.error('Nada pembuka gagal diputar:', err);
    }
  };

  const [isAdmin, setIsAdmin] = useState(() => readStorage(STORAGE_KEYS.ADMIN_AUTH, false));
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/privasi') {
      return 'privasi';
    }
    return 'dashboard';
  });
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle');

  const navigateTab = (tabId) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined' && window.history && window.history.pushState) {
      const targetPath = tabId === 'privasi' ? '/privasi' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      const isPrivasi = window.location.pathname.replace(/\/+$/, '') === '/privasi';
      setActiveTab(isPrivasi ? 'privasi' : 'dashboard');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [kkList, setKkList] = useState(() => readStorage(STORAGE_KEYS.KK, []));
  const [kkRequests, setKkRequests] = useState(() => readStorage(STORAGE_KEYS.KK_REQUESTS, []));
  const [suratList, setSuratList] = useState(() => readStorage(STORAGE_KEYS.SURAT, []));
  const [jimpitanMap, setJimpitanMap] = useState(() => readStorage(STORAGE_KEYS.JIMPITAN, {}));
  const [kasList, setKasList] = useState(() => readStorage(STORAGE_KEYS.KAS, []));
  const [stores, setStores] = useState(() => readStorage(STORAGE_KEYS.STORES, []));
  const [aduanList, setAduanList] = useState(() => readStorage(STORAGE_KEYS.ADUAN, []));
  const [rondaSchedule, setRondaSchedule] = useState(() => readStorage(STORAGE_KEYS.RONDA_SCHEDULE, DEFAULT_RONDA_SCHEDULE));
  const [rondaLogs, setRondaLogs] = useState(() => readStorage(STORAGE_KEYS.RONDA_LOGS, []));
  const [assets, setAssets] = useState(() => readStorage(STORAGE_KEYS.ASSETS, DEFAULT_ASSETS));
  const [assetLoans, setAssetLoans] = useState(() => readStorage(STORAGE_KEYS.ASSET_LOANS, []));
  const [panicLogs, setPanicLogs] = useState(() => readStorage(STORAGE_KEYS.PANIC_LOGS, []));
  const [gallery, setGallery] = useState(() => readStorage(STORAGE_KEYS.GALLERY, []));
  const [pengurus, setPengurus] = useState(() => readStorage(STORAGE_KEYS.PENGURUS, DEFAULT_PENGURUS));
  const [announcements, setAnnouncements] = useState(() => readStorage(STORAGE_KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS));

  useEffect(() => writeStorage(STORAGE_KEYS.KK, kkList), [kkList]);
  useEffect(() => writeStorage(STORAGE_KEYS.KK_REQUESTS, kkRequests), [kkRequests]);
  useEffect(() => writeStorage(STORAGE_KEYS.SURAT, suratList), [suratList]);
  useEffect(() => writeStorage(STORAGE_KEYS.JIMPITAN, jimpitanMap), [jimpitanMap]);
  useEffect(() => writeStorage(STORAGE_KEYS.KAS, kasList), [kasList]);
  useEffect(() => writeStorage(STORAGE_KEYS.STORES, stores), [stores]);
  useEffect(() => writeStorage(STORAGE_KEYS.ADUAN, aduanList), [aduanList]);
  useEffect(() => writeStorage(STORAGE_KEYS.RONDA_SCHEDULE, rondaSchedule), [rondaSchedule]);
  useEffect(() => writeStorage(STORAGE_KEYS.RONDA_LOGS, rondaLogs), [rondaLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.ASSETS, assets), [assets]);
  useEffect(() => writeStorage(STORAGE_KEYS.ASSET_LOANS, assetLoans), [assetLoans]);
  useEffect(() => writeStorage(STORAGE_KEYS.PANIC_LOGS, panicLogs), [panicLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.GALLERY, gallery), [gallery]);
  useEffect(() => writeStorage(STORAGE_KEYS.PENGURUS, pengurus), [pengurus]);
  useEffect(() => writeStorage(STORAGE_KEYS.ANNOUNCEMENTS, announcements), [announcements]);
  useEffect(() => writeStorage(STORAGE_KEYS.ADMIN_AUTH, isAdmin), [isAdmin]);

  const pullSheetsData = async (showToast = false) => {
    try {
      setSyncStatus('syncing');
      const data = await fetchFromSheets();
      if (!data) {
        setSyncStatus('idle');
        return;
      }
      if (Array.isArray(data.kk) && data.kk.length > 0) setKkList(data.kk);
      if (Array.isArray(data.kkRequests) && data.kkRequests.length > 0) setKkRequests(data.kkRequests);
      if (Array.isArray(data.surat) && data.surat.length > 0) setSuratList(data.surat);
      if (data.jimpitanMap && Object.keys(data.jimpitanMap).length > 0) setJimpitanMap(data.jimpitanMap);
      if (Array.isArray(data.kas) && data.kas.length > 0) setKasList(data.kas);
      if (Array.isArray(data.stores) && data.stores.length > 0) setStores(data.stores);
      if (Array.isArray(data.aduan) && data.aduan.length > 0) setAduanList(data.aduan);
      if (Array.isArray(data.rondaSchedule) && data.rondaSchedule.length > 0) setRondaSchedule(data.rondaSchedule);
      if (Array.isArray(data.rondaLogs) && data.rondaLogs.length > 0) setRondaLogs(data.rondaLogs);
      if (Array.isArray(data.assets) && data.assets.length > 0) setAssets(data.assets);
      if (Array.isArray(data.assetLoans) && data.assetLoans.length > 0) setAssetLoans(data.assetLoans);
      if (Array.isArray(data.panicLogs) && data.panicLogs.length > 0) setPanicLogs(data.panicLogs);
      if (Array.isArray(data.gallery) && data.gallery.length > 0) setGallery(data.gallery);
      if (Array.isArray(data.pengurus) && data.pengurus.length > 0) setPengurus(data.pengurus);
      if (Array.isArray(data.announcements) && data.announcements.length > 0) setAnnouncements(data.announcements);

      setSyncStatus('synced');
      if (showToast) notify('Data tersinkronisasi dari Google Sheets.');
    } catch (err) {
      console.error('Gagal tarik data Sheets:', err);
      setSyncStatus('error');
      if (showToast) notify('Gagal memuat dari Sheets, memakai cache lokal.', 'info');
    }
  };

  const pushAllToSheets = async () => {
    try {
      setSyncStatus('syncing');
      await postToSheets({
        action: 'syncAll',
        payload: {
          kk: kkList,
          kkRequests,
          surat: suratList,
          jimpitanMap,
          kas: kasList,
          stores,
          aduan: aduanList,
          rondaSchedule,
          rondaLogs,
          assets,
          assetLoans,
          panicLogs,
          gallery,
          pengurus,
          announcements
        }
      });
      setSyncStatus('synced');
      notify('Sinkronisasi ke Google Sheets dikirim.');
    } catch (err) {
      console.error('Gagal kirim ke Sheets:', err);
      setSyncStatus('error');
      notify('Gagal mengirim ke Google Sheets.', 'error');
    }
  };

  useEffect(() => {
    pullSheetsData(false);
  }, []);

  useEffect(() => {
    if (!showSplash) {
      stopWelcomeAudio();
      return;
    }
    audioStartedRef.current = false;
    playWelcomeAudio(false);

    const handleFirstGesture = () => {
      playWelcomeAudio(false);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true });

    const durationMs = 10000;
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setSplashProgress(pct);
      if (elapsed >= durationMs) {
        clearInterval(interval);
        setShowSplash(false);
      }
    }, 100);
    return () => {
      clearInterval(interval);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      stopWelcomeAudio();
    };
  }, [showSplash]);

  useEffect(() => {
    const linkId = 'megantoro-poppins-font';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const notify = (msg, type = 'success') => {
    setToast({ id: Date.now(), msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const currentMonthKey = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const kasSummary = useMemo(() => {
    const income = kasList
      .filter((k) => k.type === 'income')
      .reduce((acc, k) => acc + Number(k.amount || 0), 0);
    const expense = kasList
      .filter((k) => k.type === 'expense')
      .reduce((acc, k) => acc + Number(k.amount || 0), 0);
    return { income, expense, balance: income - expense };
  }, [kasList]);

  const jimpitanSummary = useMemo(() => {
    const monthData = jimpitanMap[currentMonthKey] || {};
    let totalCollected = 0;
    let paidFullCount = 0;
    let unpaidList = [];

    kkList.forEach((kk) => {
      const weeks = monthData[kk.id] || [false, false, false, false];
      const paidWeeks = weeks.filter(Boolean).length;
      totalCollected += paidWeeks * JIMPITAN_WEEKLY_AMOUNT;
      if (paidWeeks === 4) {
        paidFullCount += 1;
      } else {
        unpaidList.push({ ...kk, paidWeeks, shortfall: (4 - paidWeeks) * JIMPITAN_WEEKLY_AMOUNT });
      }
    });

    const targetTotal = kkList.length * 4 * JIMPITAN_WEEKLY_AMOUNT;
    return { totalCollected, targetTotal, paidFullCount, unpaidList };
  }, [jimpitanMap, currentMonthKey, kkList]);

  const activeSuratCount = useMemo(
    () => suratList.filter((s) => s.status === 'Menunggu Verifikasi').length,
    [suratList]
  );

  const openAduanCount = useMemo(
    () => aduanList.filter((a) => a.status !== 'Selesai').length,
    [aduanList]
  );

  const todayRonda = useMemo(() => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const todayName = days[new Date().getDay()];
    return rondaSchedule.find((r) => r.day === todayName) || rondaSchedule[0];
  }, [rondaSchedule]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (
      loginEmail.trim().toLowerCase() === ADMIN_CREDENTIALS.email &&
      loginPassword === ADMIN_CREDENTIALS.password
    ) {
      setIsAdmin(true);
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
      setLoginError('');
      notify('Login Admin berhasil! Seluruh akses kelola aktif.');
    } else {
      setLoginError('Email atau password Admin tidak sesuai.');
    }
  };

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    notify('Keluar dari Mode Admin. Kembali ke Mode Warga.', 'info');
  };

  const navItems = [
    { id: 'dashboard', label: 'Beranda', icon: Home },
    { id: 'kk', label: 'Warga & Kas', icon: Users },
    { id: 'mfood', label: 'M-Food', icon: UtensilsCrossed },
    { id: 'surat', label: 'Layanan', icon: FileText }
  ];

  const quickMenuRow1 = [
    { id: 'kk', label: 'Data KK', icon: Users, badge: `${kkList.length}/${MAX_KK}`, color: 'text-[#0D9488]', bg: 'bg-[#E6F4F1]' },
    { id: 'jimpitan', label: 'Jimpitan', icon: Wallet, badge: 'Rp 5rb', color: 'text-[#C6936B]', bg: 'bg-[#F8ECE2]' },
    { id: 'kas', label: 'Buku Kas', icon: BookOpen, badge: 'Kas RT', color: 'text-[#0D9488]', bg: 'bg-[#E6F4F1]' },
    { id: 'surat', label: 'E-Surat', icon: FileText, badge: activeSuratCount ? `${activeSuratCount}` : null, color: 'text-[#C6936B]', bg: 'bg-[#F8ECE2]' }
  ];

  const quickMenuRow2 = [
    { id: 'mfood', label: 'M-Food', icon: UtensilsCrossed, badge: `${stores.length} Gerai`, color: 'text-[#C6936B]', bg: 'bg-[#F8ECE2]' },
    { id: 'ronda', label: 'Jadwal Ronda', icon: CalendarCheck, badge: todayRonda?.group, color: 'text-[#0D9488]', bg: 'bg-[#E6F4F1]' },
    { id: 'aduan', label: 'Aduan Warga', icon: MessageSquareWarning, badge: openAduanCount ? `${openAduanCount}` : null, color: 'text-[#C6936B]', bg: 'bg-[#F8ECE2]' },
    { id: 'assets', label: 'Aset RT', icon: Package, badge: `${assets.length}`, color: 'text-[#0D9488]', bg: 'bg-[#E6F4F1]' }
  ];

  const quickMenuRow3 = [
    { id: 'gallery', label: 'Galeri 4 Sisi', icon: Camera, color: 'text-[#0D9488]', bg: 'bg-[#E6F4F1]' },
    { id: 'pengurus', label: 'Pengurus RT', icon: UserCheck, color: 'text-[#C6936B]', bg: 'bg-[#F8ECE2]' },
    { id: 'panic', label: 'Panic Button', icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' }
  ];

  const notifCount = jimpitanSummary.unpaidList.length + openAduanCount + activeSuratCount + kkRequests.length;

  return (
    <div
      className="min-h-screen text-[#2D2926] pb-24 lg:pb-8"
      style={{
        fontFamily: "'Poppins', sans-serif",
        background: 'linear-gradient(180deg, #FAF6F2 0%, #F5EFEA 100%)'
      }}
    >
      {showSplash && (
        <div
          onClick={() => playWelcomeAudio(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-12 text-white bg-gradient-to-br from-[#2D2926] via-[#3F5E5A] to-[#0D9488] ms-splash-exit"
        >
          <div className="w-full flex justify-end">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSplash(false);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium backdrop-blur transition"
            >
              Lewati
            </button>
          </div>

          <div className="flex flex-col items-center text-center space-y-5 max-w-md">
            <div className="w-28 h-28 rounded-3xl bg-white/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.35)] flex items-center justify-center ms-logo-pulse">
              <img
                src="/Logo.jpg"
                alt="Logo Kampung Megantoro Digital Smart"
                className="w-full h-full object-cover rounded-2xl"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>

            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#F3D5BD] font-semibold">
                RT 01 RW 02 • Desa Mijen • Demak
              </p>
              <h1 className="text-xl sm:text-2xl font-bold leading-snug">
                Selamat datang Di Kampung Megantoro Digital Smart
              </h1>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#CFA07A] transition-[width] duration-100 ease-linear"
                style={{ width: `${splashProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-center text-white/75">
              Memuat sistem warga... {Math.max(1, Math.ceil((100 - splashProgress) / 10))}d
            </p>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm rounded-2xl bg-[#2D2926] text-white px-4 py-3 shadow-xl flex items-center gap-2.5 text-sm animate-[fadeSlideIn_0.25s_ease-out]">
          <CheckCircle2 className="w-4 h-4 text-[#CFA07A] shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes logoBootPulse {
          0%, 100% { transform: scale(0.96); box-shadow: 0 14px 36px rgba(0,0,0,0.28); }
          50% { transform: scale(1.04); box-shadow: 0 22px 54px rgba(207,160,122,0.45); }
        }
        .ms-logo-pulse {
          animation: logoBootPulse 2.4s ease-in-out infinite;
        }
        .ms-page-enter {
          animation: fadeSlideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ms-card-hover {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ms-card-hover:active {
          transform: scale(0.97);
        }
      `}</style>

      <div className="max-w-7xl mx-auto lg:flex lg:gap-6 lg:px-6 lg:pt-6">
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 space-y-4">
          <div className="rounded-3xl bg-[#F7EFE8] p-5 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0D9488] text-white flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm truncate">MEGANTORO SMART</h2>
                <p className="text-[11px] text-[#7A726D] truncate">RT 01 RW 02 • Desa Mijen</p>
              </div>
            </div>
            <p className="text-[10px] text-[#7A726D] mt-3 leading-relaxed">
              Kec. Kebonagung, Kab. Demak • Kapasitas {MAX_KK} KK
            </p>
          </div>

          <div className="rounded-3xl bg-[#F7EFE8] p-3 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)] space-y-1">
            {[
              { id: 'dashboard', label: 'Beranda Utama', icon: Home },
              { id: 'kk', label: 'Data KK (60 KK)', icon: Users },
              { id: 'jimpitan', label: 'Jimpitan Rp 5.000', icon: Wallet },
              { id: 'kas', label: 'Buku Kas RT', icon: BookOpen },
              { id: 'surat', label: 'E-Surat Online', icon: FileText },
              { id: 'mfood', label: 'M-Food UMKM', icon: UtensilsCrossed },
              { id: 'ronda', label: 'Jadwal Ronda', icon: CalendarCheck },
              { id: 'aduan', label: 'Aduan Warga', icon: MessageSquareWarning },
              { id: 'assets', label: 'Daftar Aset RT', icon: Package },
              { id: 'gallery', label: 'Galeri 4 Sisi', icon: Camera },
              { id: 'pengurus', label: 'Pengurus RT', icon: UserCheck },
              { id: 'panic', label: 'Panic Button', icon: AlertTriangle },
              { id: 'privasi', label: 'Kebijakan Privasi', icon: Shield }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                    active
                      ? 'bg-[#CFA07A] text-white shadow-sm'
                      : 'text-[#2D2926] hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <header className="rounded-b-[2rem] lg:rounded-3xl bg-gradient-to-r from-[#73938E] via-[#5F8A85] to-[#0D9488] text-white px-5 py-5 shadow-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="font-bold text-base sm:text-lg tracking-tight truncate">
                      MEGANTORO SMART
                    </h1>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-medium shrink-0">
                      {isAdmin ? 'ADMIN' : 'WARGA'}
                    </span>
                  </div>
                  <p className="text-xs text-white/85 truncate">
                    RT 01 RW 02 • Desa Mijen, Kebonagung, Demak
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => pullSheetsData(true)}
                  title="Tarik data dari Google Sheets"
                  className="px-2.5 h-10 rounded-2xl bg-white/20 hover:bg-white/30 text-[11px] font-semibold flex items-center gap-1 transition"
                >
                  <span className={`w-2 h-2 rounded-full ${
                    syncStatus === 'syncing'
                      ? 'bg-amber-300 animate-pulse'
                      : syncStatus === 'error'
                      ? 'bg-rose-300'
                      : 'bg-emerald-200'
                  }`} />
                  <span className="hidden sm:inline">
                    {syncStatus === 'syncing' ? 'Sync...' : 'Sheets'}
                  </span>
                </button>

                {isAdmin && (
                  <button
                    onClick={pushAllToSheets}
                    title="Simpan semua data ke Google Sheets"
                    className="px-2.5 h-10 rounded-2xl bg-white/20 hover:bg-white/30 text-[11px] font-semibold hidden md:flex items-center gap-1 transition"
                  >
                    Upload
                  </button>
                )}

                <button
                  onClick={() => setShowNotifDrawer(true)}
                  className="relative w-10 h-10 rounded-2xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
                  aria-label="Notifikasi"
                >
                  <Bell className="w-5 h-5" />
                  {notifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#CFA07A] text-[10px] font-bold flex items-center justify-center text-white">
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </button>

                {isAdmin ? (
                  <button
                    onClick={handleLogoutAdmin}
                    className="px-3 h-10 rounded-2xl bg-white text-[#2D2926] text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:bg-[#FAF6F2] transition"
                  >
                    <LogOut className="w-4 h-4 text-[#0D9488]" />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="px-3 h-10 rounded-2xl bg-[#CFA07A] hover:bg-[#b98963] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                  >
                    <Lock className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => navigateTab('kas')}
                className="cursor-pointer rounded-3xl bg-[#F7EFE8]/95 text-[#2D2926] p-3.5 flex items-center justify-between gap-3 shadow-sm hover:bg-white transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#CFA07A] to-[#D97706] text-white flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#7A726D]">Saldo Kas RT Terkini</p>
                    <p className="font-bold text-sm truncate">{formatIDR(kasSummary.balance)}</p>
                    <p className="text-[10px] text-[#0D9488] font-medium truncate">
                      Jimpitan: {formatIDR(jimpitanSummary.totalCollected)}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] text-[10px] font-semibold shrink-0">
                  Kas Aktif
                </span>
              </div>

              <div
                onClick={() => navigateTab('kk')}
                className="cursor-pointer rounded-3xl bg-[#F7EFE8]/95 text-[#2D2926] p-3.5 flex items-center justify-between gap-3 shadow-sm hover:bg-white transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#73938E] to-[#0D9488] text-white flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#7A726D]">KK Terdaftar (Kapasitas {MAX_KK})</p>
                    <p className="font-bold text-sm truncate">
                      {kkList.length} / {MAX_KK} KK
                    </p>
                    <p className="text-[10px] text-[#C6936B] font-medium truncate">
                      E-Surat Menunggu: {activeSuratCount}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F8ECE2] text-[#C6936B] text-[10px] font-semibold shrink-0">
                  {suratList.length} Surat
                </span>
              </div>
            </div>
          </header>

          <div key={activeTab} className="px-4 sm:px-5 pt-5 space-y-5 ms-page-enter">
            {activeTab === 'dashboard' && (
              <DashboardView
                announcements={announcements}
                setAnnouncements={setAnnouncements}
                isAdmin={isAdmin}
                notify={notify}
                todayRonda={todayRonda}
                kasSummary={kasSummary}
                jimpitanSummary={jimpitanSummary}
                activeSuratCount={activeSuratCount}
                openAduanCount={openAduanCount}
                quickMenuRow1={quickMenuRow1}
                quickMenuRow2={quickMenuRow2}
                quickMenuRow3={quickMenuRow3}
                setActiveTab={navigateTab}
                gallery={gallery}
                stores={stores}
              />
            )}
            {activeTab === 'kk' && (
              <KKModule kkList={kkList} setKkList={setKkList} kkRequests={kkRequests} setKkRequests={setKkRequests} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'jimpitan' && (
              <JimpitanModule kkList={kkList} jimpitanMap={jimpitanMap} setJimpitanMap={setJimpitanMap} currentMonthKey={currentMonthKey} jimpitanSummary={jimpitanSummary} isAdmin={isAdmin} notify={notify} setKasList={setKasList} />
            )}
            {activeTab === 'kas' && (
              <KasModule kasList={kasList} setKasList={setKasList} kasSummary={kasSummary} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'surat' && (
              <SuratModule suratList={suratList} setSuratList={setSuratList} kkList={kkList} pengurus={pengurus} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'mfood' && (
              <MFoodModule stores={stores} setStores={setStores} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'aduan' && (
              <AduanModule aduanList={aduanList} setAduanList={setAduanList} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'ronda' && (
              <RondaModule rondaSchedule={rondaSchedule} setRondaSchedule={setRondaSchedule} rondaLogs={rondaLogs} setRondaLogs={setRondaLogs} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'assets' && (
              <AssetsModule assets={assets} setAssets={setAssets} assetLoans={assetLoans} setAssetLoans={setAssetLoans} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'panic' && (
              <PanicModule panicLogs={panicLogs} setPanicLogs={setPanicLogs} notify={notify} />
            )}
            {activeTab === 'gallery' && (
              <GalleryModule gallery={gallery} setGallery={setGallery} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'pengurus' && (
              <PengurusModule pengurus={pengurus} setPengurus={setPengurus} isAdmin={isAdmin} notify={notify} />
            )}
            {activeTab === 'privasi' && (
              <PrivasiModule pengurus={pengurus} onBack={() => navigateTab('dashboard')} />
            )}
          </div>
        </main>
      </div>

      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl bg-[#F7EFE8]/95 backdrop-blur border border-white shadow-[0_10px_28px_rgba(45,41,38,0.14)] px-2 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (item.id === 'kk' && ['jimpitan', 'kas'].includes(activeTab)) ||
            (item.id === 'surat' && ['aduan', 'ronda', 'assets', 'gallery', 'pengurus', 'panic', 'privasi'].includes(activeTab));
          return (
            <button
              key={item.id}
              onClick={() => navigateTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                isActive ? 'bg-[#CFA07A] text-white shadow-sm' : 'text-[#7A726D]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FAF6F2] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#E6F4F1] text-[#0D9488] flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-base">Login Admin RT 01 RW 02</h2>
                  <p className="text-xs text-[#7A726D]">Akses penuh 12 modul pengelolaan</p>
                </div>
              </div>
              <button onClick={() => setShowLoginModal(false)} className="p-1.5 rounded-xl hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#7A726D]">Email Admin</label>
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="admin@megantoro.id" className="mt-1 w-full rounded-2xl bg-white px-4 py-2.5 text-sm border border-[#E6DDD5] focus:outline-none focus:border-[#0D9488]" />
              </div>
              <div>
                <label className="text-xs font-medium text-[#7A726D]">Password</label>
                <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" className="mt-1 w-full rounded-2xl bg-white px-4 py-2.5 text-sm border border-[#E6DDD5] focus:outline-none focus:border-[#0D9488]" />
              </div>
              {loginError && <p className="text-xs text-rose-600 font-medium">{loginError}</p>}
              <button type="submit" className="w-full rounded-full bg-[#CFA07A] hover:bg-[#b98963] text-white font-semibold py-3 text-sm shadow-md transition">
                Masuk Mode Admin
              </button>
            </form>
          </div>
        </div>
      )}

      {showNotifDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-full max-w-sm bg-[#FAF6F2] h-full p-5 overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#0D9488]" /> Notifikasi RT
              </h3>
              <button onClick={() => setShowNotifDrawer(false)} className="p-1.5 rounded-xl hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#F7EFE8] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#C6936B]">Tagihan Jimpitan Belum Lunas</p>
              <p className="text-xs text-[#7A726D]">{jimpitanSummary.unpaidList.length} KK belum melunasi 4 minggu jimpitan bulan ini.</p>
            </div>
            <div className="rounded-2xl bg-[#F7EFE8] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0D9488]">Aduan Warga Aktif</p>
              <p className="text-xs text-[#7A726D]">{openAduanCount} aduan sedang diproses/menunggu.</p>
            </div>
            <div className="rounded-2xl bg-[#F7EFE8] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#2D2926]">Pengajuan E-Surat & Perubahan KK</p>
              <p className="text-xs text-[#7A726D]">{activeSuratCount} E-Surat & {kkRequests.length} usulan perubahan KK.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Halaman Kebijakan Privasi (/privasi)
function PrivasiModule({ pengurus, onBack }) {
  const ketua = pengurus?.[0];
  return (
    <div className="rounded-3xl bg-white p-5 sm:p-6 border border-[#E6DDD5] space-y-4 text-xs leading-relaxed">
      <div className="flex items-center justify-between gap-2 border-b border-[#EFE6DE] pb-3">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0D9488]">/privasi</span>
          <h2 className="font-bold text-base text-[#2D2926]">Kebijakan Privasi MEGANTORO SMART</h2>
          <p className="text-[11px] text-[#7A726D]">RT 01 RW 02, Desa Mijen, Kec. Kebonagung, Kab. Demak</p>
        </div>
        <button onClick={onBack} className="rounded-full bg-[#F7EFE8] px-3.5 py-1.5 text-xs font-semibold text-[#2D2926]">
          Kembali
        </button>
      </div>

      <section className="space-y-1.5">
        <h3 className="font-bold text-sm">1. Data yang Dikumpulkan</h3>
        <p className="text-[#7A726D]">
          Aplikasi mencatat data administrasi warga yang diinput pengurus/warga: nomor KK, nama kepala keluarga, alamat/blok, nomor WhatsApp, catatan jimpitan & buku kas, pengajuan E-Surat, aduan, peminjaman aset, serta titik lokasi darurat saat Panic Button ditekan.
        </p>
      </section>

      <section className="space-y-1.5">
        <h3 className="font-bold text-sm">2. Tujuan Penggunaan Data</h3>
        <p className="text-[#7A726D]">
          Seluruh data digunakan semata-mata untuk pelayanan RT 01 RW 02, transparansi keuangan lingkungan, koordinasi ronda/keamanan, pemberdayaan UMKM M-Food, dan respon keadaan darurat.
        </p>
      </section>

      <section className="space-y-1.5">
        <h3 className="font-bold text-sm">3. Penyimpanan & Keamanan</h3>
        <p className="text-[#7A726D]">
          Data disimpan secara lokal di perangkat (localStorage) dan disinkronkan ke Google Sheets milik pengurus melalui Google Apps Script. Kami tidak menjual atau menyewakan data warga kepada pihak ketiga.
        </p>
      </section>

      <section className="space-y-1.5">
        <h3 className="font-bold text-sm">4. Hak Warga & Kontak Pengurus</h3>
        <p className="text-[#7A726D]">
          Warga dapat mengajukan koreksi atau pembaruan data KK melalui menu Data KK atau menghubungi pengurus RT 01 RW 02 ({ketua?.name || 'Ketua RT 01 RW 02'}).
        </p>
      </section>
    </div>
  );
}

// Komponen modul lainnya tetap sama seperti versi sebelumnya
function DashboardView({ announcements, setAnnouncements, isAdmin, notify, todayRonda, quickMenuRow1, quickMenuRow2, quickMenuRow3, setActiveTab, gallery, stores }) {
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const addAnnouncement = (e) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnContent.trim()) return;
    setAnnouncements([{ id: 'ann-' + Date.now(), title: newAnnTitle.trim(), date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }), content: newAnnContent.trim() }, ...announcements]);
    setNewAnnTitle('');
    setNewAnnContent('');
    notify('Pengumuman RT dipublikasikan.');
  };
  const showcaseItems = useMemo(() => {
    const items = [];
    gallery.slice(0, 2).forEach((g) => items.push({ id: g.id, title: g.title, tag: 'Galeri RT', image: g.photos?.[0] || '' }));
    stores.slice(0, 3 - items.length).forEach((s) => items.push({ id: s.id, title: s.name, tag: 'M-Food', image: s.products?.[0]?.photo || '' }));
    while (items.length < 3) items.push({ id: 'ph-' + items.length, title: items.length === 0 ? 'Kegiatan RT' : items.length === 1 ? 'Kuliner Warga' : 'Gotong Royong', tag: 'MEGANTORO', image: '' });
    return items.slice(0, 3);
  }, [gallery, stores]);

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-gradient-to-br from-[#F3D5BD] via-[#E8C3A8] to-[#CFA07A] text-[#2D2926] p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 text-[11px] font-semibold text-[#2D2926]">
            <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" /> Ronda Malam Ini: {todayRonda?.group}
          </span>
          <h2 className="text-lg sm:text-xl font-bold leading-snug">{announcements[0]?.title || 'Selamat Datang di Megantoro Smart'}</h2>
          <p className="text-xs sm:text-sm text-[#2D2926]/80 max-w-xl">{announcements[0]?.content || 'Portal administrasi, jimpitan Rp 5.000/minggu, UMKM M-Food, dan respon darurat warga RT 01 RW 02.'}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button onClick={() => setActiveTab('surat')} className="rounded-full bg-[#2D2926] text-white px-4 py-2.5 text-xs font-semibold hover:bg-black transition">Ajukan E-Surat</button>
          <button onClick={() => setActiveTab('panic')} className="rounded-full bg-rose-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 shadow hover:bg-rose-700 transition"><AlertTriangle className="w-3.5 h-3.5" /> Panic Button</button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {quickMenuRow1.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="relative rounded-3xl bg-[#F7EFE8] hover:bg-white hover:-translate-y-0.5 p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] ms-card-hover transition">
                {item.badge && <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-semibold text-[#7A726D] shadow-xs">{item.badge}</span>}
                <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}><Icon className="w-5 h-5" /></div>
                <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {quickMenuRow2.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="relative rounded-3xl bg-[#F7EFE8] hover:bg-white p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] transition">
                {item.badge && <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-semibold text-[#7A726D] shadow-xs">{item.badge}</span>}
                <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}><Icon className="w-5 h-5" /></div>
                <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {quickMenuRow3.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="rounded-3xl bg-[#F7EFE8] hover:bg-white p-3.5 flex items-center justify-center gap-2.5 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] transition">
                <div className={`w-9 h-9 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}><Icon className="w-4 h-4" /></div>
                <span className="text-xs font-semibold truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-[#F7EFE8] p-4 sm:p-5 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm">Sorotan Galeri & M-Food</h3>
          <button onClick={() => setActiveTab('mfood')} className="text-xs font-semibold text-[#0D9488] flex items-center gap-0.5">Lihat Semua <ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {showcaseItems.map((item) => (
            <div key={item.id} onClick={() => setActiveTab(item.tag === 'M-Food' ? 'mfood' : 'gallery')} className="cursor-pointer group">
              <div className="aspect-square rounded-2xl bg-white overflow-hidden flex items-center justify-center border border-[#E6DDD5]">
                {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition" /> : <Camera className="w-7 h-7 text-[#C6936B]" />}
              </div>
              <p className="mt-1.5 text-[11px] font-semibold truncate">{item.title}</p>
              <p className="text-[10px] text-[#7A726D]">{item.tag}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-[#F7EFE8] p-4 sm:p-5 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)] space-y-3">
        <h3 className="font-bold text-sm">Pengumuman Warga</h3>
        {isAdmin && (
          <form onSubmit={addAnnouncement} className="grid sm:grid-cols-3 gap-2 pb-2 border-b border-[#E6DDD5]">
            <input type="text" placeholder="Judul pengumuman..." value={newAnnTitle} onChange={(e) => setNewAnnTitle(e.target.value)} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <input type="text" placeholder="Isi pengumuman..." value={newAnnContent} onChange={(e) => setNewAnnContent(e.target.value)} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <button type="submit" className="rounded-full bg-[#CFA07A] text-white text-xs font-semibold py-2 px-4">+ Publikasikan</button>
          </form>
        )}
        <div className="space-y-2">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-2xl bg-white/80 p-3.5 flex items-start justify-between gap-3">
              <div><p className="text-xs font-bold">{a.title}</p><p className="text-xs text-[#7A726D] mt-0.5">{a.content}</p></div>
              <span className="text-[10px] text-[#7A726D] shrink-0">{a.date}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function KKModule({ kkList, setKkList, kkRequests, setKkRequests, isAdmin, notify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  const [reqForm, setReqForm] = useState({ noKK: '', headName: '', note: '' });
  const filtered = useMemo(() => kkList.filter((kk) => (kk.headName.toLowerCase().includes(search.toLowerCase()) || kk.noKK.toLowerCase().includes(search.toLowerCase()) || kk.address.toLowerCase().includes(search.toLowerCase())) && (statusFilter === 'Semua' || kk.status === statusFilter)), [kkList, search, statusFilter]);
  const handleSaveKK = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!editingId && kkList.length >= MAX_KK) return notify(`Kapasitas maksimal ${MAX_KK} KK telah tercapai.`, 'error');
    const members = form.membersText.split(',').map((s) => s.trim()).filter(Boolean);
    if (editingId) { setKkList(kkList.map((item) => (item.id === editingId ? { ...item, ...form, members } : item))); notify('Data Kepala Keluarga diperbarui.'); setEditingId(null); }
    else { setKkList([...kkList, { id: 'kk-' + Date.now(), ...form, members }]); notify('Data Kepala Keluarga berhasil ditambahkan.'); }
    setForm({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  };
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-bold text-base">Data Kepala Keluarga (Kapasitas {MAX_KK} KK)</h2><p className="text-xs text-[#7A726D]">Terdaftar: <span className="font-semibold text-[#0D9488]">{kkList.length}</span> / {MAX_KK} KK</p></div>
        <div className="flex flex-wrap gap-2">
          <input type="text" placeholder="Cari nama / No. KK / blok..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]"><option value="Semua">Semua Status</option><option value="Tetap">Tetap</option><option value="Kontrak/Sewa">Kontrak/Sewa</option></select>
        </div>
      </div>
      {isAdmin ? (
        <form onSubmit={handleSaveKK} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">{editingId ? 'Edit Data KK' : 'Input Data KK Baru (Admin)'}</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="No. KK" value={form.noKK} onChange={(e) => setForm({ ...form, noKK: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Nama Kepala Keluarga" value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Alamat / Blok" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input required placeholder="No. WhatsApp" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"><option value="Tetap">Tetap</option><option value="Kontrak/Sewa">Kontrak/Sewa</option></select>
            <input placeholder="Anggota (pisah koma)" value={form.membersText} onChange={(e) => setForm({ ...form, membersText: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
          </div>
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">{editingId ? 'Simpan Perubahan' : '+ Tambah KK'}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setKkRequests([{ id: 'req-' + Date.now(), ...reqForm, date: new Date().toLocaleDateString('id-ID'), status: 'Menunggu' }, ...kkRequests]); setReqForm({ noKK: '', headName: '', note: '' }); notify('Usulan perubahan KK dikirim.'); }} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">Ajukan Perubahan Data KK</h3>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input required placeholder="No. KK" value={reqForm.noKK} onChange={(e) => setReqForm({ ...reqForm, noKK: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Nama KK" value={reqForm.headName} onChange={(e) => setReqForm({ ...reqForm, headName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Rincian perubahan" value={reqForm.note} onChange={(e) => setReqForm({ ...reqForm, note: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
          </div>
          <button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">Kirim Usulan</button>
        </form>
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((kk, idx) => (
          <div key={kk.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-1.5">
            <div className="flex justify-between"><div><span className="text-[10px] font-semibold text-[#0D9488]">#{idx + 1} • {kk.status}</span><h4 className="font-bold text-sm">{kk.headName}</h4><p className="text-[11px] text-[#7A726D]">No. KK: {kk.noKK}</p></div>{isAdmin && <div className="flex gap-1"><button onClick={() => { setEditingId(kk.id); setForm({ noKK: kk.noKK, headName: kk.headName, address: kk.address, wa: kk.wa, status: kk.status, membersText: (kk.members || []).join(', ') }); }} className="p-1.5 rounded-xl bg-[#F7EFE8]"><Edit3 className="w-3.5 h-3.5" /></button><button onClick={() => setKkList(kkList.filter((k) => k.id !== kk.id))} className="p-1.5 rounded-xl bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button></div>}</div>
            <p className="text-xs text-[#7A726D]">Alamat: {kk.address} • WA: {kk.wa}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function JimpitanModule({ kkList, jimpitanMap, setJimpitanMap, currentMonthKey, jimpitanSummary, isAdmin, notify, setKasList }) {
  const [monthKey, setMonthKey] = useState(currentMonthKey);
  const monthData = jimpitanMap[monthKey] || {};
  const toggleWeek = (kkId, weekIdx) => {
    if (!isAdmin) return notify('Hanya Admin yang dapat mengubah ceklis jimpitan.', 'info');
    const prev = monthData[kkId] || [false, false, false, false];
    setJimpitanMap({ ...jimpitanMap, [monthKey]: { ...monthData, [kkId]: prev.map((v, i) => (i === weekIdx ? !v : v)) } });
  };
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-bold text-base">Jimpitan Warga (Rp 5.000 / Minggu)</h2><p className="text-xs text-[#7A726D]">Terkumpul: <span className="font-bold text-[#0D9488]">{formatIDR(jimpitanSummary.totalCollected)}</span></p></div>
        <div className="flex gap-2">
          <input type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
          <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Laporan Jimpitan RT 01 RW 02 (${monthKey})\nTotal: ${formatIDR(jimpitanSummary.totalCollected)}`)}`, '_blank')} className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">Share WA</button>
          {isAdmin && <button onClick={() => { setKasList((p) => [{ id: 'kas-' + Date.now(), date: new Date().toISOString().slice(0, 10), type: 'income', category: 'Jimpitan', description: `Rekap Jimpitan ${monthKey}`, amount: jimpitanSummary.totalCollected }, ...p]); notify('Disinkronkan ke Buku Kas.'); }} className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">Catat Kas</button>}
        </div>
      </div>
      <div className="rounded-3xl bg-white border border-[#E6DDD5] divide-y divide-[#F5EFEA]">
        {kkList.map((kk) => {
          const weeks = monthData[kk.id] || [false, false, false, false];
          return (
            <div key={kk.id} className="p-3.5 flex items-center justify-between text-xs">
              <div><p className="font-semibold">{kk.headName}</p><p className="text-[10px] text-[#7A726D]">{kk.address}</p></div>
              <div className="flex gap-1.5">{[0, 1, 2, 3].map((w) => <button key={w} onClick={() => toggleWeek(kk.id, w)} className={`w-7 h-7 rounded-xl font-bold ${weeks[w] ? 'bg-[#0D9488] text-white' : 'bg-[#F7EFE8]'}`}>{weeks[w] ? '✓' : w + 1}</button>)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KasModule({ kasList, setKasList, kasSummary, isAdmin, notify }) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), type: 'income', category: 'Jimpitan', description: '', amount: '' });
  const chartData = useMemo(() => {
    const map = {};
    kasList.forEach((item) => {
      const m = (item.date || '').slice(0, 7) || 'Umum';
      if (!map[m]) map[m] = { month: m, Pemasukan: 0, Pengeluaran: 0 };
      if (item.type === 'income') map[m].Pemasukan += Number(item.amount || 0);
      else map[m].Pengeluaran += Number(item.amount || 0);
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [kasList]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-[#E6F4F1] p-4"><p className="text-[11px] text-[#0D9488]">Pemasukan</p><p className="font-bold text-sm text-[#0D9488]">{formatIDR(kasSummary.income)}</p></div>
        <div className="rounded-3xl bg-rose-50 p-4"><p className="text-[11px] text-rose-600">Pengeluaran</p><p className="font-bold text-sm text-rose-600">{formatIDR(kasSummary.expense)}</p></div>
        <div className="rounded-3xl bg-[#F7EFE8] p-4"><p className="text-[11px] text-[#7A726D]">Saldo Kas</p><p className="font-bold text-sm">{formatIDR(kasSummary.balance)}</p></div>
      </div>
      <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#EFE6DE" /><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="Pemasukan" fill="#0D9488" radius={[8, 8, 0, 0]} /><Bar dataKey="Pengeluaran" fill="#CFA07A" radius={[8, 8, 0, 0]} /></BarChart>
        </ResponsiveContainer>
      </div>
      {isAdmin && (
        <form onSubmit={(e) => { e.preventDefault(); setKasList([{ id: 'kas-' + Date.now(), ...form, amount: Number(form.amount) }, ...kasList]); setForm({ ...form, description: '', amount: '' }); notify('Transaksi tersimpan.'); }} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-4 gap-2">
          <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs"><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select>
          <input required placeholder="Keterangan" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
          <div className="flex gap-2"><input type="number" required placeholder="Nominal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full rounded-2xl bg-white px-3 py-2 text-xs" /><button type="submit" className="rounded-2xl bg-[#0D9488] text-white px-3 text-xs font-semibold">Simpan</button></div>
        </form>
      )}
    </div>
  );
}

function SuratModule({ suratList, setSuratList, pengurus, isAdmin, notify }) {
  const [form, setForm] = useState({ applicantName: '', nik: '', type: 'Surat Keterangan Domisili', purpose: '' });
  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); setSuratList([{ id: 'SRT-' + Date.now().toString().slice(-5), ...form, date: new Date().toLocaleDateString('id-ID'), status: 'Menunggu Verifikasi' }, ...suratList]); setForm({ applicantName: '', nik: '', type: 'Surat Keterangan Domisili', purpose: '' }); notify('E-Surat diajukan.'); }} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h2 className="font-bold text-base">Layanan E-Surat Online</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Nama Pemohon" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs" />
          <input required placeholder="NIK / No. KK" value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs"><option>Surat Keterangan Domisili</option><option>SKTM</option><option>Pengantar KTP/KK</option></select>
          <input required placeholder="Keperluan" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs" />
        </div>
        <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2.5 text-xs font-semibold">Ajukan E-Surat</button>
      </form>
      <div className="space-y-2">{suratList.map((s) => <div key={s.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex justify-between items-center text-xs"><div><b>{s.type}</b> • {s.applicantName} ({s.status})</div>{isAdmin && s.status !== 'Disetujui' && <button onClick={() => { setSuratList(suratList.map((x) => x.id === s.id ? { ...x, status: 'Disetujui', signedBy: pengurus[0]?.name || 'Ketua RT' } : x)); notify('E-Surat disetujui.'); }} className="rounded-full bg-[#0D9488] text-white px-3 py-1">Setujui</button>}</div>)}</div>
    </div>
  );
}

function MFoodModule({ stores, setStores, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', category: 'Makanan', wa: '', desc: '' });
  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={(e) => { e.preventDefault(); setStores([{ id: 'st-' + Date.now(), ...form, products: [], reviews: [] }, ...stores]); setForm({ name: '', category: 'Makanan', wa: '', desc: '' }); notify('Gerai ditambahkan.'); }} className="rounded-3xl bg-[#F7EFE8] p-5 grid sm:grid-cols-4 gap-2.5">
          <input required placeholder="Nama Gerai" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs"><option>Makanan</option><option>Minuman</option><option>Jajanan</option></select>
          <input required placeholder="WA Penjual" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">+ Gerai</button>
        </form>
      )}
      <div className="grid sm:grid-cols-2 gap-3">{stores.map((s) => <div key={s.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex justify-between items-center text-xs"><div><b>{s.name}</b><p className="text-[#7A726D]">{s.category}</p></div><a href={`https://wa.me/${formatWA(s.wa)}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#0D9488] text-white px-3 py-1.5 font-semibold">Pesan WA</a></div>)}</div>
    </div>
  );
}

function AduanModule({ aduanList, setAduanList, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', category: 'Keamanan', desc: '' });
  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); setAduanList([{ id: 'ADU-' + Date.now().toString().slice(-4), ...form, date: new Date().toLocaleDateString('id-ID'), status: 'Diterima' }, ...aduanList]); setForm({ name: '', category: 'Keamanan', desc: '' }); notify('Aduan terkirim.'); }} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <div className="grid sm:grid-cols-3 gap-2.5"><input required placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" /><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs"><option>Keamanan</option><option>Kebersihan</option><option>Infrastruktur</option></select><input required placeholder="Deskripsi" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" /></div>
        <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">Kirim Aduan</button>
      </form>
      <div className="space-y-2">{aduanList.map((a) => <div key={a.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex justify-between items-center text-xs"><div><b>{a.desc}</b><p className="text-[#7A726D]">{a.name} • {a.status}</p></div>{isAdmin && a.status !== 'Selesai' && <button onClick={() => setAduanList(aduanList.map((x) => x.id === a.id ? { ...x, status: 'Selesai' } : x))} className="rounded-full bg-[#0D9488] text-white px-3 py-1">Selesai</button>}</div>)}</div>
    </div>
  );
}

function RondaModule({ rondaSchedule, setRondaSchedule, rondaLogs, setRondaLogs, isAdmin, notify }) {
  const [note, setNote] = useState('');
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{rondaSchedule.map((r) => <div key={r.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-1"><div className="flex justify-between"><b className="text-[#0D9488]">{r.day}</b><span>{r.group}</span></div>{isAdmin ? <input value={r.members} onChange={(e) => setRondaSchedule(rondaSchedule.map((x) => x.id === r.id ? { ...x, members: e.target.value } : x))} className="w-full rounded-xl bg-[#FAF6F2] px-2.5 py-1.5" /> : <p>{r.members}</p>}</div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); setRondaLogs([{ id: 'rl-' + Date.now(), date: new Date().toLocaleDateString('id-ID'), note }, ...rondaLogs]); setNote(''); notify('Laporan ronda tersimpan.'); }} className="flex gap-2"><input required placeholder="Catatan ronda malam..." value={note} onChange={(e) => setNote(e.target.value)} className="flex-1 rounded-2xl bg-white px-4 py-2 text-xs border border-[#E6DDD5]" /><button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">Simpan</button></form>
    </div>
  );
}

function AssetsModule({ assets, setAssets, assetLoans, setAssetLoans, isAdmin, notify }) {
  const [loanForm, setLoanForm] = useState({ assetId: assets[0]?.id || '', borrower: '', date: '', purpose: '' });
  const markAssetReturned = (asset) => {
    if (!isAdmin) return;
    setAssets(assets.map((a) => (a.id === asset.id ? { ...a, status: 'Tersedia' } : a)));
    setAssetLoans(assetLoans.map((l) => (l.assetId === asset.id && l.status === 'Disetujui' ? { ...l, status: 'Dikembalikan' } : l)));
    notify(`${asset.name} dikonfirmasi dikembalikan.`);
  };
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">{assets.map((a) => <div key={a.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-1.5"><div className="flex justify-between items-center"><b>{a.name}</b><span className={`px-2 py-0.5 rounded-full font-semibold ${a.status === 'Tersedia' ? 'bg-[#E6F4F1] text-[#0D9488]' : 'bg-[#F8ECE2] text-[#C6936B]'}`}>{a.status}</span></div><p className="text-[#7A726D]">{a.category} • {a.qty} unit • {a.condition}</p>{isAdmin && a.status === 'Sedang Dipinjam' && <button onClick={() => markAssetReturned(a)} className="rounded-full bg-[#0D9488] text-white px-3 py-1 text-[11px] font-semibold">Tandai Kembali</button>}</div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); const asset = assets.find((a) => a.id === loanForm.assetId); setAssetLoans([{ id: 'LN-' + Date.now().toString().slice(-4), assetName: asset?.name || 'Aset', ...loanForm, status: 'Menunggu Verifikasi' }, ...assetLoans]); setLoanForm({ ...loanForm, borrower: '', purpose: '' }); notify('Permohonan pinjam dikirim.'); }} className="rounded-3xl bg-[#F7EFE8] p-5 grid sm:grid-cols-4 gap-2.5"><select value={loanForm.assetId} onChange={(e) => setLoanForm({ ...loanForm, assetId: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">{assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select><input required placeholder="Nama Peminjam" value={loanForm.borrower} onChange={(e) => setLoanForm({ ...loanForm, borrower: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" /><input type="date" required value={loanForm.date} onChange={(e) => setLoanForm({ ...loanForm, date: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" /><button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">Ajukan Pinjam</button></form>
      {assetLoans.length > 0 && <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">{assetLoans.map((l) => <div key={l.id} className="flex justify-between items-center bg-[#FAF6F2] p-2.5 rounded-2xl"><span><b>{l.borrower}</b> pinjam {l.assetName} ({l.date}) — {l.status}</span>{isAdmin && l.status === 'Menunggu Verifikasi' && <button onClick={() => { setAssetLoans(assetLoans.map((x) => x.id === l.id ? { ...x, status: 'Disetujui' } : x)); setAssets(assets.map((a) => a.id === l.assetId ? { ...a, status: 'Sedang Dipinjam' } : a)); notify('Disetujui.'); }} className="text-[#0D9488] font-semibold">Setujui</button>}{isAdmin && l.status === 'Disetujui' && <button onClick={() => { setAssetLoans(assetLoans.map((x) => x.id === l.id ? { ...x, status: 'Dikembalikan' } : x)); setAssets(assets.map((a) => a.id === l.assetId ? { ...a, status: 'Tersedia' } : a)); notify('Dikembalikan.'); }} className="text-[#0D9488] font-semibold">Tandai Kembali</button>}</div>)}</div>}
    </div>
  );
}

function PanicModule({ panicLogs, setPanicLogs, notify }) {
  return (
    <div className="space-y-3">{EMERGENCY_CONTACTS.map((c) => <button key={c.name} onClick={() => { setPanicLogs([{ id: 'PAN-' + Date.now(), target: c.name, time: new Date().toLocaleString('id-ID') }, ...panicLogs]); notify(`Peringatan dikirim ke ${c.name}`); window.open(`https://wa.me/${formatWA(c.wa)}?text=${encodeURIComponent('DARURAT RT 01 RW 02 Desa Mijen!')}`, '_blank'); }} className="w-full rounded-3xl bg-rose-600 text-white p-4 text-sm font-semibold flex justify-between items-center"><span>{c.name}</span><span>Kirim WA</span></button>)}</div>
  );
}

function GalleryModule({ gallery, setGallery, isAdmin, notify }) {
  const [title, setTitle] = useState('');
  return (
    <div className="space-y-4">
      {isAdmin && <form onSubmit={(e) => { e.preventDefault(); setGallery([{ id: 'gal-' + Date.now(), title, date: new Date().toLocaleDateString('id-ID'), photos: [], likes: 0, comments: [] }, ...gallery]); setTitle(''); notify('Galeri ditambahkan.'); }} className="flex gap-2"><input required placeholder="Judul kegiatan..." value={title} onChange={(e) => setTitle(e.target.value)} className="flex-1 rounded-2xl bg-white px-4 py-2 text-xs border border-[#E6DDD5]" /><button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">+ Galeri</button></form>}
      <div className="grid sm:grid-cols-2 gap-3">{gallery.map((g) => <div key={g.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs"><b>{g.title}</b><p className="text-[#7A726D]">{g.date}</p></div>)}</div>
    </div>
  );
}

function PengurusModule({ pengurus, setPengurus, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', role: '', wa: '' });
  return (
    <div className="space-y-4">
      {isAdmin && <form onSubmit={(e) => { e.preventDefault(); setPengurus([...pengurus, { id: 'pg-' + Date.now(), ...form }]); setForm({ name: '', role: '', wa: '' }); notify('Pengurus ditambahkan.'); }} className="grid sm:grid-cols-4 gap-2"><input required placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" /><input required placeholder="Jabatan" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" /><input required placeholder="WA" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" /><button type="submit" className="rounded-full bg-[#0D9488] text-white text-xs font-semibold">+ Tambah</button></form>}
      <div className="grid sm:grid-cols-2 gap-3">{pengurus.map((p) => <div key={p.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex justify-between items-center text-xs"><div><b>{p.name}</b><p className="text-[#7A726D]">{p.role}</p></div><a href={`https://wa.me/${formatWA(p.wa)}`} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] font-semibold">WA</a></div>)}</div>
    </div>
  );
}
