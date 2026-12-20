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
  // Menggunakan text/plain menghindari preflight CORS yang sering ditolak Apps Script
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
  // Splash / Opening Screen (sekitar 10 detik saat aplikasi dibuka)
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Fungsi memutar audio sapaan (Web Speech API - Bahasa Indonesia)
  const playWelcomeAudio = () => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        'Selamat datang di Kampung Megantoro Digital Smart'
      );
      utterance.lang = 'id-ID';
      utterance.rate = 0.92;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Audio sapaan gagal diputar:', err);
    }
  };

  // Multi-level Auth State
  const [isAdmin, setIsAdmin] = useState(() => readStorage(STORAGE_KEYS.ADMIN_AUTH, false));
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | kk | jimpitan | kas | surat | mfood | ronda | aduan | assets | panic | gallery | pengurus
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle | syncing | synced | error

  // Persistent Data States (Kosongkan nama fiktif KK agar siap input 60 KK riil)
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

  // Sync to localStorage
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

  // Tarik data awal dari Google Sheets saat aplikasi dibuka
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

  // Kirim seluruh state lokal ke Google Sheets (syncAll)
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

  // Timer opening 10 detik ala boot screen HP
  useEffect(() => {
    if (!showSplash) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (!isAudioMuted) {
      playWelcomeAudio();
    }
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
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [showSplash]);

  // Inject Poppins Google Font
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

  // Ringkasan Keuangan & Status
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

  // Handler Login Admin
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

  // ========================================================================
  // KOMPONEN NAVIGASI & HEADER (WARM LUXURY SOFT NEUMORPHIC)
  // ========================================================================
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
      {/* Layar Pembuka / Opening Boot Screen (10 Detik) */}
      {showSplash && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-12 text-white bg-gradient-to-br from-[#2D2926] via-[#3F5E5A] to-[#0D9488] ms-splash-exit">
          <div className="w-full flex justify-between items-center">
            <button
              onClick={() => {
                if (isAudioMuted) {
                  setIsAudioMuted(false);
                  playWelcomeAudio();
                } else {
                  setIsAudioMuted(true);
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium backdrop-blur transition"
            >
              {isAudioMuted ? 'Nyalakan Suara' : 'Putar Ulang Suara'}
            </button>
            <button
              onClick={() => setShowSplash(false)}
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

      {/* Toast Notification */}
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

      {/* Container Utama Responsif */}
      <div className="max-w-7xl mx-auto lg:flex lg:gap-6 lg:px-6 lg:pt-6">
        {/* Sidebar Desktop */}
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
              { id: 'panic', label: 'Panic Button', icon: AlertTriangle }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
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

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {/* 1. HEADER ATAS (SAGE/TEAL LEMBUT) */}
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

            {/* 2. KARTU INFORMASI UTAMA (AVATAR BULAT DI ATAS KARTU) */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setActiveTab('kas')}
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
                onClick={() => setActiveTab('kk')}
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

          {/* KONTEN HALAMAN */}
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
                setActiveTab={setActiveTab}
                gallery={gallery}
                stores={stores}
              />
            )}

            {activeTab === 'kk' && (
              <KKModule
                kkList={kkList}
                setKkList={setKkList}
                kkRequests={kkRequests}
                setKkRequests={setKkRequests}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'jimpitan' && (
              <JimpitanModule
                kkList={kkList}
                jimpitanMap={jimpitanMap}
                setJimpitanMap={setJimpitanMap}
                currentMonthKey={currentMonthKey}
                jimpitanSummary={jimpitanSummary}
                isAdmin={isAdmin}
                notify={notify}
                setKasList={setKasList}
              />
            )}

            {activeTab === 'kas' && (
              <KasModule
                kasList={kasList}
                setKasList={setKasList}
                kasSummary={kasSummary}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'surat' && (
              <SuratModule
                suratList={suratList}
                setSuratList={setSuratList}
                kkList={kkList}
                pengurus={pengurus}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'mfood' && (
              <MFoodModule
                stores={stores}
                setStores={setStores}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'aduan' && (
              <AduanModule
                aduanList={aduanList}
                setAduanList={setAduanList}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'ronda' && (
              <RondaModule
                rondaSchedule={rondaSchedule}
                setRondaSchedule={setRondaSchedule}
                rondaLogs={rondaLogs}
                setRondaLogs={setRondaLogs}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'assets' && (
              <AssetsModule
                assets={assets}
                setAssets={setAssets}
                assetLoans={assetLoans}
                setAssetLoans={setAssetLoans}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'panic' && (
              <PanicModule
                panicLogs={panicLogs}
                setPanicLogs={setPanicLogs}
                notify={notify}
              />
            )}

            {activeTab === 'gallery' && (
              <GalleryModule
                gallery={gallery}
                setGallery={setGallery}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}

            {activeTab === 'pengurus' && (
              <PengurusModule
                pengurus={pengurus}
                setPengurus={setPengurus}
                isAdmin={isAdmin}
                notify={notify}
              />
            )}
          </div>
        </main>
      </div>

      {/* 6. BOTTOM NAVIGATION BAR (MOBILE) */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl bg-[#F7EFE8]/95 backdrop-blur border border-white shadow-[0_10px_28px_rgba(45,41,38,0.14)] px-2 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (item.id === 'kk' && ['jimpitan', 'kas'].includes(activeTab)) ||
            (item.id === 'surat' && ['aduan', 'ronda', 'assets', 'gallery', 'pengurus', 'panic'].includes(activeTab));
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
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

      {/* MODAL LOGIN ADMIN */}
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
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@megantoro.id"
                  className="mt-1 w-full rounded-2xl bg-white px-4 py-2.5 text-sm border border-[#E6DDD5] focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#7A726D]">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-2xl bg-white px-4 py-2.5 text-sm border border-[#E6DDD5] focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              {loginError && <p className="text-xs text-rose-600 font-medium">{loginError}</p>}
              <button
                type="submit"
                className="w-full rounded-full bg-[#CFA07A] hover:bg-[#b98963] text-white font-semibold py-3 text-sm shadow-md transition"
              >
                Masuk Mode Admin
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER NOTIFIKASI & PENGINGAT */}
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
              <p className="text-xs text-[#7A726D]">
                {jimpitanSummary.unpaidList.length} KK belum melunasi 4 minggu jimpitan bulan ini.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F7EFE8] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0D9488]">Aduan Warga Aktif</p>
              <p className="text-xs text-[#7A726D]">{openAduanCount} aduan sedang diproses/menunggu.</p>
            </div>

            <div className="rounded-2xl bg-[#F7EFE8] p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#2D2926]">Pengajuan E-Surat & Perubahan KK</p>
              <p className="text-xs text-[#7A726D]">
                {activeSuratCount} E-Surat & {kkRequests.length} usulan perubahan KK.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL 1: DASHBOARD / BERANDA
// ============================================================================
function DashboardView({
  announcements,
  setAnnouncements,
  isAdmin,
  notify,
  todayRonda,
  kasSummary,
  jimpitanSummary,
  activeSuratCount,
  openAduanCount,
  quickMenuRow1,
  quickMenuRow2,
  quickMenuRow3,
  setActiveTab,
  gallery,
  stores
}) {
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');

  const addAnnouncement = (e) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnContent.trim()) return;
    setAnnouncements([
      {
        id: 'ann-' + Date.now(),
        title: newAnnTitle.trim(),
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        content: newAnnContent.trim()
      },
      ...announcements
    ]);
    setNewAnnTitle('');
    setNewAnnContent('');
    notify('Pengumuman RT dipublikasikan.');
  };

  const showcaseItems = useMemo(() => {
    const items = [];
    gallery.slice(0, 2).forEach((g) =>
      items.push({
        id: g.id,
        title: g.title,
        tag: 'Galeri RT',
        image: g.photos?.[0] || ''
      })
    );
    stores.slice(0, 3 - items.length).forEach((s) =>
      items.push({
        id: s.id,
        title: s.name,
        tag: 'M-Food',
        image: s.products?.[0]?.photo || ''
      })
    );
    while (items.length < 3) {
      items.push({
        id: 'ph-' + items.length,
        title: items.length === 0 ? 'Kegiatan RT' : items.length === 1 ? 'Kuliner Warga' : 'Gotong Royong',
        tag: 'MEGANTORO',
        image: ''
      });
    }
    return items.slice(0, 3);
  }, [gallery, stores]);

  return (
    <div className="space-y-5">
      {/* 3. HERO BANNER VISUAL */}
      <section className="rounded-3xl bg-gradient-to-br from-[#F3D5BD] via-[#E8C3A8] to-[#CFA07A] text-[#2D2926] p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 text-[11px] font-semibold text-[#2D2926]">
            <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" /> Ronda Malam Ini: {todayRonda?.group}
          </span>
          <h2 className="text-lg sm:text-xl font-bold leading-snug">
            {announcements[0]?.title || 'Selamat Datang di Megantoro Smart'}
          </h2>
          <p className="text-xs sm:text-sm text-[#2D2926]/80 max-w-xl">
            {announcements[0]?.content ||
              'Portal administrasi, jimpitan Rp 5.000/minggu, UMKM M-Food, dan respon darurat warga RT 01 RW 02.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('surat')}
            className="rounded-full bg-[#2D2926] text-white px-4 py-2.5 text-xs font-semibold hover:bg-black transition"
          >
            Ajukan E-Surat
          </button>
          <button
            onClick={() => setActiveTab('panic')}
            className="rounded-full bg-rose-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 shadow hover:bg-rose-700 transition"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Panic Button
          </button>
        </div>
      </section>

      {/* 4. GRID 4 KOLOM AKSES CEPAT */}
      <section className="space-y-3">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {quickMenuRow1.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative rounded-3xl bg-[#F7EFE8] hover:bg-white hover:-translate-y-0.5 p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] ms-card-hover transition"
              >
                {item.badge && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-semibold text-[#7A726D] shadow-xs">
                    {item.badge}
                  </span>
                )}
                <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {quickMenuRow2.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative rounded-3xl bg-[#F7EFE8] hover:bg-white p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] transition"
              >
                {item.badge && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-white text-[9px] font-semibold text-[#7A726D] shadow-xs">
                    {item.badge}
                  </span>
                )}
                <div className={`w-11 h-11 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          {quickMenuRow3.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="rounded-3xl bg-[#F7EFE8] hover:bg-white p-3.5 flex items-center justify-center gap-2.5 shadow-[5px_5px_12px_rgba(45,41,38,0.06),-5px_-5px_12px_rgba(255,255,255,0.85)] transition"
              >
                <div className={`w-9 h-9 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. SOROTAN GALERI & M-FOOD (3 KARTU KOTAK) */}
      <section className="rounded-3xl bg-[#F7EFE8] p-4 sm:p-5 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm">Sorotan Galeri & M-Food</h3>
          <button onClick={() => setActiveTab('mfood')} className="text-xs font-semibold text-[#0D9488] flex items-center gap-0.5">
            Lihat Semua <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {showcaseItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveTab(item.tag === 'M-Food' ? 'mfood' : 'gallery')}
              className="cursor-pointer group"
            >
              <div className="aspect-square rounded-2xl bg-white overflow-hidden flex items-center justify-center border border-[#E6DDD5]">
                {item.image ? (
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                ) : (
                  <Camera className="w-7 h-7 text-[#C6936B]" />
                )}
              </div>
              <p className="mt-1.5 text-[11px] font-semibold truncate">{item.title}</p>
              <p className="text-[10px] text-[#7A726D]">{item.tag}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Papan Pengumuman & Form Admin */}
      <section className="rounded-3xl bg-[#F7EFE8] p-4 sm:p-5 shadow-[6px_6px_14px_rgba(45,41,38,0.06),-6px_-6px_14px_rgba(255,255,255,0.85)] space-y-3">
        <h3 className="font-bold text-sm">Pengumuman Warga</h3>
        {isAdmin && (
          <form onSubmit={addAnnouncement} className="grid sm:grid-cols-3 gap-2 pb-2 border-b border-[#E6DDD5]">
            <input
              type="text"
              placeholder="Judul pengumuman..."
              value={newAnnTitle}
              onChange={(e) => setNewAnnTitle(e.target.value)}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"
            />
            <input
              type="text"
              placeholder="Isi pengumuman..."
              value={newAnnContent}
              onChange={(e) => setNewAnnContent(e.target.value)}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"
            />
            <button type="submit" className="rounded-full bg-[#CFA07A] text-white text-xs font-semibold py-2 px-4">
              + Publikasikan
            </button>
          </form>
        )}
        <div className="space-y-2">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-2xl bg-white/80 p-3.5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold">{a.title}</p>
                <p className="text-xs text-[#7A726D] mt-0.5">{a.content}</p>
              </div>
              <span className="text-[10px] text-[#7A726D] shrink-0">{a.date}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// MODUL 2: DATA KEPALA KELUARGA (KAPASITAS 60 KK)
// ============================================================================
function KKModule({ kkList, setKkList, kkRequests, setKkRequests, isAdmin, notify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    noKK: '',
    headName: '',
    address: '',
    wa: '',
    status: 'Tetap',
    membersText: ''
  });
  const [reqForm, setReqForm] = useState({ noKK: '', headName: '', note: '' });

  const filtered = useMemo(() => {
    return kkList.filter((kk) => {
      const matchSearch =
        kk.headName.toLowerCase().includes(search.toLowerCase()) ||
        kk.noKK.toLowerCase().includes(search.toLowerCase()) ||
        kk.address.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'Semua' || kk.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [kkList, search, statusFilter]);

  const handleSaveKK = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!editingId && kkList.length >= MAX_KK) {
      notify(`Kapasitas maksimal ${MAX_KK} KK telah tercapai.`, 'error');
      return;
    }
    const members = form.membersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingId) {
      setKkList(
        kkList.map((item) =>
          item.id === editingId ? { ...item, ...form, members } : item
        )
      );
      notify('Data Kepala Keluarga diperbarui.');
      setEditingId(null);
    } else {
      setKkList([
        ...kkList,
        { id: 'kk-' + Date.now(), ...form, members }
      ]);
      notify('Data Kepala Keluarga berhasil ditambahkan.');
    }
    setForm({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  };

  const startEdit = (kk) => {
    setEditingId(kk.id);
    setForm({
      noKK: kk.noKK,
      headName: kk.headName,
      address: kk.address,
      wa: kk.wa,
      status: kk.status,
      membersText: (kk.members || []).join(', ')
    });
  };

  const handleDelete = (id) => {
    if (!isAdmin) return;
    setKkList(kkList.filter((k) => k.id !== id));
    notify('Data KK dihapus.');
  };

  const submitChangeRequest = (e) => {
    e.preventDefault();
    setKkRequests([
      { id: 'req-' + Date.now(), ...reqForm, date: new Date().toLocaleDateString('id-ID'), status: 'Menunggu' },
      ...kkRequests
    ]);
    setReqForm({ noKK: '', headName: '', note: '' });
    notify('Usulan perubahan data KK dikirim untuk verifikasi Admin.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Data Kepala Keluarga (Kapasitas {MAX_KK} KK)</h2>
          <p className="text-xs text-[#7A726D]">
            Terdaftar: <span className="font-semibold text-[#0D9488]">{kkList.length}</span> / {MAX_KK} KK
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A726D] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari nama / No. KK / blok..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl bg-white pl-9 pr-3 py-2 text-xs border border-[#E6DDD5]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]"
          >
            <option value="Semua">Semua Status</option>
            <option value="Tetap">Tetap</option>
            <option value="Kontrak/Sewa">Kontrak/Sewa</option>
          </select>
        </div>
      </div>

      {/* Form Admin Tambah / Edit KK */}
      {isAdmin ? (
        <form onSubmit={handleSaveKK} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">
            {editingId ? 'Edit / Rename Data KK' : 'Input Data KK Baru (Admin)'}
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="No. KK (16 digit)"
              value={form.noKK}
              onChange={(e) => setForm({ ...form, noKK: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="Nama Kepala Keluarga"
              value={form.headName}
              onChange={(e) => setForm({ ...form, headName: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="Alamat / No. Rumah / Blok"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="No. WhatsApp (08...)"
              value={form.wa}
              onChange={(e) => setForm({ ...form, wa: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            >
              <option value="Tetap">Status Huni: Tetap</option>
              <option value="Kontrak/Sewa">Status Huni: Kontrak/Sewa</option>
            </select>
            <input
              placeholder="Anggota keluarga (pisah koma)"
              value={form.membersText}
              onChange={(e) => setForm({ ...form, membersText: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">
              {editingId ? 'Simpan Perubahan' : '+ Tambah KK'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
                }}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      ) : (
        <form onSubmit={submitChangeRequest} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">Ajukan Perubahan Data KK (Verifikasi Admin)</h3>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input
              required
              placeholder="No. KK"
              value={reqForm.noKK}
              onChange={(e) => setReqForm({ ...reqForm, noKK: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="Nama Kepala Keluarga"
              value={reqForm.headName}
              onChange={(e) => setReqForm({ ...reqForm, headName: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="Rincian perubahan (tambah anggota/pindah)"
              value={reqForm.note}
              onChange={(e) => setReqForm({ ...reqForm, note: e.target.value })}
              className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"
            />
          </div>
          <button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">
            Kirim Usulan Perubahan
          </button>
        </form>
      )}

      {/* Antrian Usulan Perubahan KK */}
      {kkRequests.length > 0 && (
        <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2">
          <h4 className="text-xs font-bold text-[#C6936B]">Usulan Perubahan Data KK ({kkRequests.length})</h4>
          {kkRequests.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FAF6F2] p-2.5 rounded-2xl">
              <div>
                <span className="font-semibold">{r.headName}</span> ({r.noKK}) — {r.note}
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-medium">{r.status}</span>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setKkRequests(kkRequests.filter((x) => x.id !== r.id));
                      notify('Usulan KK ditandai selesai diproses.');
                    }}
                    className="text-[#0D9488] font-semibold"
                  >
                    Tandai Selesai
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Daftar KK */}
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.length === 0 ? (
          <div className="sm:col-span-2 rounded-3xl bg-white p-8 text-center text-xs text-[#7A726D]">
            Belum ada data KK tersimpan. Login sebagai Admin untuk menginput data riil 60 KK.
          </div>
        ) : (
          filtered.map((kk, idx) => (
            <div key={kk.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold text-[#0D9488]">#{idx + 1} • {kk.status}</span>
                  <h4 className="font-bold text-sm">{kk.headName}</h4>
                  <p className="text-[11px] text-[#7A726D]">No. KK: {kk.noKK}</p>
                </div>
                {isAdmin && (
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(kk)} className="p-1.5 rounded-xl bg-[#F7EFE8] text-[#2D2926]">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(kk.id)} className="p-1.5 rounded-xl bg-rose-50 text-rose-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs text-[#7A726D]">Alamat: {kk.address} • WA: {kk.wa}</p>
              {kk.members?.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {kk.members.map((m, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-[#FAF6F2] text-[10px] text-[#2D2926]">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODUL 3: JIMPITAN (RP 5.000 / MINGGU)
// ============================================================================
function JimpitanModule({
  kkList,
  jimpitanMap,
  setJimpitanMap,
  currentMonthKey,
  jimpitanSummary,
  isAdmin,
  notify,
  setKasList
}) {
  const [monthKey, setMonthKey] = useState(currentMonthKey);
  const monthData = jimpitanMap[monthKey] || {};

  const toggleWeek = (kkId, weekIdx) => {
    if (!isAdmin) {
      notify('Hanya Admin yang dapat mengubah ceklis jimpitan.', 'info');
      return;
    }
    const prevWeeks = monthData[kkId] || [false, false, false, false];
    const nextWeeks = prevWeeks.map((v, i) => (i === weekIdx ? !v : v));
    setJimpitanMap({
      ...jimpitanMap,
      [monthKey]: {
        ...monthData,
        [kkId]: nextWeeks
      }
    });
  };

  const syncToKas = () => {
    if (!isAdmin) return;
    setKasList((prev) => [
      {
        id: 'kas-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        type: 'income',
        category: 'Jimpitan',
        description: `Rekap Jimpitan Bulan ${monthKey}`,
        amount: jimpitanSummary.totalCollected
      },
      ...prev
    ]);
    notify('Total jimpitan disinkronkan ke Buku Kas RT.');
  };

  const shareToWhatsApp = () => {
    const lines = [
      `*LAPORAN JIMPITAN RT 01 RW 02*`,
      `Desa Mijen, Kec. Kebonagung, Kab. Demak`,
      `Periode: ${monthKey} (Tarif: Rp 5.000/minggu)`,
      `Total Terkumpul: ${formatIDR(jimpitanSummary.totalCollected)}`,
      `KK Lunas 4 Minggu: ${jimpitanSummary.paidFullCount}/${kkList.length}`,
      ``,
      `Rincian per KK:`
    ];
    kkList.forEach((kk, idx) => {
      const w = monthData[kk.id] || [false, false, false, false];
      const mark = w.map((b, i) => `M${i + 1}:${b ? '✓' : '✗'}`).join(' ');
      lines.push(`${idx + 1}. ${kk.headName} [${mark}]`);
    });
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const sendReminderWA = (kk) => {
    const msg = `Assalamu'alaikum ${kk.headName}, pengingat iuran Jimpitan RT 01 RW 02 periode ${monthKey} (Rp 5.000/minggu). Terima kasih.`;
    window.open(`https://wa.me/${formatWA(kk.wa)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Jimpitan Warga (Rp 5.000 / Minggu)</h2>
          <p className="text-xs text-[#7A726D]">
            Terkumpul: <span className="font-bold text-[#0D9488]">{formatIDR(jimpitanSummary.totalCollected)}</span> • Lunas 4 Minggu: {jimpitanSummary.paidFullCount}/{kkList.length} KK
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="month"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]"
          />
          <button
            onClick={shareToWhatsApp}
            className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" /> Share ke WA Grup
          </button>
          {isAdmin && (
            <button
              onClick={syncToKas}
              className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold"
            >
              Catat ke Buku Kas
            </button>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-[#E6DDD5] overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#FAF6F2] text-[#7A726D]">
            <tr>
              <th className="text-left p-3">Kepala Keluarga</th>
              <th className="text-center p-3">M1</th>
              <th className="text-center p-3">M2</th>
              <th className="text-center p-3">M3</th>
              <th className="text-center p-3">M4</th>
              <th className="text-right p-3">Total</th>
              <th className="text-center p-3">Status / Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kkList.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-[#7A726D]">
                  Belum ada data KK. Tambahkan KK terlebih dahulu di menu Data KK.
                </td>
              </tr>
            ) : (
              kkList.map((kk) => {
                const weeks = monthData[kk.id] || [false, false, false, false];
                const paidCount = weeks.filter(Boolean).length;
                const isPaidFull = paidCount === 4;
                return (
                  <tr key={kk.id} className="border-t border-[#F5EFEA]">
                    <td className="p-3 font-medium">
                      <div>{kk.headName}</div>
                      <div className="text-[10px] text-[#7A726D]">{kk.address}</div>
                    </td>
                    {[0, 1, 2, 3].map((wIdx) => (
                      <td key={wIdx} className="p-3 text-center">
                        <button
                          onClick={() => toggleWeek(kk.id, wIdx)}
                          className={`w-7 h-7 rounded-xl inline-flex items-center justify-center transition ${
                            weeks[wIdx]
                              ? 'bg-[#0D9488] text-white'
                              : 'bg-[#F7EFE8] text-[#7A726D] hover:bg-[#E6DDD5]'
                          }`}
                        >
                          {weeks[wIdx] ? <Check className="w-4 h-4" /> : ''}
                        </button>
                      </td>
                    ))}
                    <td className="p-3 text-right font-semibold">{formatIDR(paidCount * JIMPITAN_WEEKLY_AMOUNT)}</td>
                    <td className="p-3 text-center">
                      {isPaidFull ? (
                        <span className="px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold">
                          Lunas
                        </span>
                      ) : (
                        <button
                          onClick={() => sendReminderWA(kk)}
                          className="px-2.5 py-1 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold hover:bg-[#CFA07A] hover:text-white transition"
                        >
                          Ingatkan WA
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// MODUL 4: BUKU KAS RT + GRAFIK + EKSPOR CSV & PRINT PDF
// ============================================================================
function KasModule({ kasList, setKasList, kasSummary, isAdmin, notify }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'income',
    category: 'Jimpitan',
    description: '',
    amount: ''
  });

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

  const addKas = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setKasList([
      { id: 'kas-' + Date.now(), ...form, amount: Number(form.amount) },
      ...kasList
    ]);
    setForm({ ...form, description: '', amount: '' });
    notify('Transaksi Buku Kas tersimpan.');
  };

  const exportCSV = () => {
    const headers = ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal'];
    const rows = kasList.map((k) => [
      k.date,
      k.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      k.category,
      `"${(k.description || '').replace(/"/g, '""')}"`,
      k.amount
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buku-kas-megantoro-rt01rw02.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Laporan CSV diunduh.');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-[#E6F4F1] p-4">
          <p className="text-[11px] text-[#0D9488]">Pemasukan</p>
          <p className="font-bold text-sm sm:text-base text-[#0D9488]">{formatIDR(kasSummary.income)}</p>
        </div>
        <div className="rounded-3xl bg-rose-50 p-4">
          <p className="text-[11px] text-rose-600">Pengeluaran</p>
          <p className="font-bold text-sm sm:text-base text-rose-600">{formatIDR(kasSummary.expense)}</p>
        </div>
        <div className="rounded-3xl bg-[#F7EFE8] p-4">
          <p className="text-[11px] text-[#7A726D]">Saldo Kas</p>
          <p className="font-bold text-sm sm:text-base">{formatIDR(kasSummary.balance)}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-bold text-sm">Grafik Pemasukan vs Pengeluaran</h3>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="rounded-full bg-[#F7EFE8] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> CSV/Excel
            </button>
            <button onClick={() => window.print()} className="rounded-full bg-[#CFA07A] text-white px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Cetak PDF
            </button>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DE" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Pemasukan" fill="#0D9488" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#CFA07A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {isAdmin && (
        <form onSubmit={addKas} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-5 gap-2.5">
          <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]">
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]">
            <option value="Jimpitan">Jimpitan</option>
            <option value="Kegiatan Warga">Kegiatan Warga</option>
            <option value="Perbaikan Fasilitas">Perbaikan Fasilitas</option>
            <option value="Operasional">Operasional</option>
            <option value="Lainnya">Lainnya</option>
          </select>
          <input required placeholder="Keterangan" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
          <div className="flex gap-2">
            <input type="number" required placeholder="Nominal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
            <button type="submit" className="rounded-2xl bg-[#0D9488] text-white px-3 text-xs font-semibold shrink-0">Simpan</button>
          </div>
        </form>
      )}

      <div className="rounded-3xl bg-white border border-[#E6DDD5] divide-y divide-[#F5EFEA]">
        {kasList.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#7A726D]">Belum ada catatan transaksi Buku Kas.</p>
        ) : (
          kasList.map((k) => (
            <div key={k.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold">{k.description}</p>
                <p className="text-[11px] text-[#7A726D]">{k.date} • {k.category}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-bold ${k.type === 'income' ? 'text-[#0D9488]' : 'text-rose-600'}`}>
                  {k.type === 'income' ? '+' : '-'}{formatIDR(k.amount)}
                </span>
                {isAdmin && (
                  <button onClick={() => setKasList(kasList.filter((x) => x.id !== k.id))} className="text-rose-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODUL 5: E-SURAT + QR PENGESAHAN KETUA RT
// ============================================================================
function SuratModule({ suratList, setSuratList, pengurus, isAdmin, notify }) {
  const [form, setForm] = useState({
    applicantName: '',
    nik: '',
    type: 'Surat Keterangan Domisili',
    purpose: ''
  });
  const [previewSurat, setPreviewSurat] = useState(null);

  const ketuaRT = pengurus[0]?.name || 'Ketua RT 01 RW 02';

  const submitSurat = (e) => {
    e.preventDefault();
    const newDoc = {
      id: 'SRT-' + Date.now().toString().slice(-5),
      ...form,
      date: new Date().toLocaleDateString('id-ID'),
      status: 'Menunggu Verifikasi',
      signedBy: ''
    };
    setSuratList([newDoc, ...suratList]);
    setForm({ applicantName: '', nik: '', type: 'Surat Keterangan Domisili', purpose: '' });
    notify('Pengajuan E-Surat terkirim.');
  };

  const approveSurat = (id) => {
    if (!isAdmin) return;
    setSuratList(
      suratList.map((s) =>
        s.id === id ? { ...s, status: 'Disetujui', signedBy: ketuaRT, approvedAt: new Date().toLocaleDateString('id-ID') } : s
      )
    );
    notify('E-Surat disetujui & dibubuhi QR Pengesahan Ketua RT.');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submitSurat} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h2 className="font-bold text-base">Layanan E-Surat Online</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Nama Pemohon" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
          <input required placeholder="NIK / No. KK" value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]">
            <option>Surat Keterangan Domisili</option>
            <option>Surat Keterangan Tidak Mampu (SKTM)</option>
            <option>Surat Pengantar KTP / KK</option>
            <option>Surat Keterangan Usaha</option>
          </select>
          <input required placeholder="Keperluan surat" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
        </div>
        <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2.5 text-xs font-semibold">
          Ajukan E-Surat
        </button>
      </form>

      <div className="space-y-2.5">
        {suratList.map((s) => (
          <div key={s.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#0D9488]">{s.id}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${s.status === 'Disetujui' ? 'bg-[#E6F4F1] text-[#0D9488]' : 'bg-[#F8ECE2] text-[#C6936B]'}`}>
                  {s.status}
                </span>
              </div>
              <h4 className="font-bold text-sm">{s.type}</h4>
              <p className="text-xs text-[#7A726D]">{s.applicantName} • {s.purpose} • {s.date}</p>
            </div>
            <div className="flex gap-2">
              {isAdmin && s.status !== 'Disetujui' && (
                <button onClick={() => approveSurat(s.id)} className="rounded-full bg-[#0D9488] text-white px-3.5 py-1.5 text-xs font-semibold">
                  Setujui & TTD QR
                </button>
              )}
              {s.status === 'Disetujui' && (
                <button onClick={() => setPreviewSurat(s)} className="rounded-full bg-[#F7EFE8] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" /> Lihat / Cetak
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {previewSurat && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4">
            <div className="text-center border-b pb-3">
              <p className="text-xs font-bold uppercase">Pemerintah Kabupaten Demak</p>
              <p className="text-xs font-semibold">Pengurus RT 01 RW 02 Desa Mijen, Kec. Kebonagung</p>
              <h3 className="font-bold text-base mt-2 underline">{previewSurat.type}</h3>
              <p className="text-[11px] text-[#7A726D]">No: {previewSurat.id}</p>
            </div>
            <p className="text-xs leading-relaxed">
              Yang bertanda tangan di bawah ini menerangkan bahwa <strong>{previewSurat.applicantName}</strong> (NIK/KK: {previewSurat.nik}) adalah warga RT 01 RW 02 Desa Mijen dan mengajukan surat untuk keperluan: <strong>{previewSurat.purpose}</strong>.
            </p>
            <div className="flex items-end justify-between pt-4">
              <div className="flex items-center gap-2 border p-2 rounded-2xl">
                <QrCode className="w-12 h-12 text-[#2D2926]" />
                <div className="text-[10px]">
                  <p className="font-bold">QR VALIDASI RT</p>
                  <p>Disahkan: {previewSurat.approvedAt}</p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p>Ketua RT 01 RW 02</p>
                <p className="font-bold mt-6 underline">{previewSurat.signedBy}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => window.print()} className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">
                Cetak Surat
              </button>
              <button onClick={() => setPreviewSurat(null)} className="rounded-full bg-[#F7EFE8] px-4 py-2 text-xs font-semibold">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL 6: M-FOOD (GERAI, RATING, REVIEW & CHECKOUT WHATSAPP)
// ============================================================================
function MFoodModule({ stores, setStores, isAdmin, notify }) {
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [storeForm, setStoreForm] = useState({ name: '', category: 'Makanan', wa: '', desc: '' });
  const [prodForm, setProdForm] = useState({ name: '', price: '', type: 'Makanan', photo: '' });
  const [checkout, setCheckout] = useState({
    productId: '',
    qty: 1,
    customerName: '',
    address: '',
    payment: 'Cash',
    delivery: 'Diantar'
  });
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const selectedStore = stores.find((s) => s.id === selectedStoreId) || null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProdForm((prev) => ({ ...prev, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const addStore = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const newStore = {
      id: 'st-' + Date.now(),
      ...storeForm,
      products: [],
      reviews: []
    };
    setStores([newStore, ...stores]);
    setStoreForm({ name: '', category: 'Makanan', wa: '', desc: '' });
    notify('Gerai M-Food berhasil ditambahkan.');
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!isAdmin || !selectedStore) return;
    const newProd = { id: 'pr-' + Date.now(), ...prodForm, price: Number(prodForm.price) };
    setStores(
      stores.map((s) =>
        s.id === selectedStore.id ? { ...s, products: [...(s.products || []), newProd] } : s
      )
    );
    setProdForm({ name: '', price: '', type: 'Makanan', photo: '' });
    notify('Produk ditambahkan ke gerai.');
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!selectedStore || !reviewText.trim()) return;
    const rev = { id: 'rev-' + Date.now(), rating: Number(reviewRating), text: reviewText.trim() };
    setStores(
      stores.map((s) =>
        s.id === selectedStore.id ? { ...s, reviews: [rev, ...(s.reviews || [])] } : s
      )
    );
    setReviewText('');
    notify('Review & rating warga tersimpan.');
  };

  const checkoutWA = (e) => {
    e.preventDefault();
    if (!selectedStore) return;
    const prod = (selectedStore.products || []).find((p) => p.id === checkout.productId) || selectedStore.products?.[0];
    if (!prod) {
      notify('Pilih produk terlebih dahulu.', 'error');
      return;
    }
    const total = Number(prod.price) * Number(checkout.qty || 1);
    const msg = [
      `*PESANAN M-FOOD - ${selectedStore.name}*`,
      `Produk: ${prod.name} x${checkout.qty}`,
      `Total: ${formatIDR(total)}`,
      `Nama Pelanggan: ${checkout.customerName}`,
      `Alamat: ${checkout.address}`,
      `Pembayaran: ${checkout.payment}`,
      `Pengambilan: ${checkout.delivery}`
    ].join('\n');
    window.open(`https://wa.me/${formatWA(selectedStore.wa)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {!selectedStore ? (
        <>
          {isAdmin && (
            <form onSubmit={addStore} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
              <h3 className="font-bold text-sm">Tambah Gerai M-Food Warga (Admin)</h3>
              <div className="grid sm:grid-cols-4 gap-2.5">
                <input required placeholder="Nama Gerai" value={storeForm.name} onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
                <select value={storeForm.category} onChange={(e) => setStoreForm({ ...storeForm, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]">
                  <option>Makanan</option>
                  <option>Minuman</option>
                  <option>Jajanan</option>
                  <option>Bahan Pokok</option>
                </select>
                <input required placeholder="WA Penjual (08...)" value={storeForm.wa} onChange={(e) => setStoreForm({ ...storeForm, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
                <input placeholder="Deskripsi singkat" value={storeForm.desc} onChange={(e) => setStoreForm({ ...storeForm, desc: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
              </div>
              <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">
                + Tambah Gerai
              </button>
            </form>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            {stores.length === 0 ? (
              <div className="sm:col-span-2 rounded-3xl bg-white p-8 text-center text-xs text-[#7A726D]">
                Belum ada gerai M-Food terdaftar.
              </div>
            ) : (
              stores.map((s) => {
                const avg =
                  s.reviews?.length
                    ? (s.reviews.reduce((a, b) => a + b.rating, 0) / s.reviews.length).toFixed(1)
                    : 'Baru';
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedStoreId(s.id)}
                    className="cursor-pointer rounded-3xl bg-white p-4 border border-[#E6DDD5] hover:border-[#0D9488] transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold">
                        {s.category}
                      </span>
                      <span className="text-xs font-semibold text-[#0D9488] flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-current" /> {avg}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm">{s.name}</h4>
                    <p className="text-xs text-[#7A726D]">{s.desc || 'UMKM warga RT 01 RW 02'}</p>
                    <p className="text-[11px] text-[#0D9488] font-medium">{(s.products || []).length} Produk • Masuk Gerai →</p>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#F7EFE8] p-4 flex items-center justify-between">
            <div>
              <button onClick={() => setSelectedStoreId(null)} className="text-xs text-[#0D9488] font-semibold flex items-center gap-1 mb-1">
                <ChevronLeft className="w-4 h-4" /> Kembali ke Daftar Gerai
              </button>
              <h3 className="font-bold text-base">{selectedStore.name}</h3>
              <p className="text-xs text-[#7A726D]">{selectedStore.category} • WA: {selectedStore.wa}</p>
            </div>
            {isAdmin && (
              <button
                onClick={() => {
                  setStores(stores.filter((x) => x.id !== selectedStore.id));
                  setSelectedStoreId(null);
                  notify('Gerai dihapus.');
                }}
                className="rounded-full bg-rose-50 text-rose-600 px-3 py-1.5 text-xs font-semibold"
              >
                Hapus Gerai
              </button>
            )}
          </div>

          {isAdmin && (
            <form onSubmit={addProduct} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] grid sm:grid-cols-4 gap-2.5">
              <input required placeholder="Nama produk" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs" />
              <input type="number" required placeholder="Harga (Rp)" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-xs" />
              <button type="submit" className="rounded-full bg-[#0D9488] text-white text-xs font-semibold py-2">+ Produk</button>
            </form>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            {(selectedStore.products || []).map((p) => (
              <div key={p.id} className="rounded-3xl bg-white p-3 border border-[#E6DDD5] space-y-2">
                <div className="aspect-video rounded-2xl bg-[#FAF6F2] overflow-hidden flex items-center justify-center">
                  {p.photo ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" /> : <UtensilsCrossed className="w-6 h-6 text-[#C6936B]" />}
                </div>
                <p className="font-bold text-xs">{p.name}</p>
                <p className="text-xs text-[#0D9488] font-semibold">{formatIDR(p.price)}</p>
              </div>
            ))}
          </div>

          {/* Form Checkout WhatsApp */}
          <form onSubmit={checkoutWA} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
            <h4 className="font-bold text-sm">Pesan & Checkout ke WhatsApp Penjual</h4>
            <div className="grid sm:grid-cols-3 gap-2.5">
              <select
                value={checkout.productId}
                onChange={(e) => setCheckout({ ...checkout, productId: e.target.value })}
                className="rounded-2xl bg-white px-3 py-2 text-xs"
              >
                {(selectedStore.products || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({formatIDR(p.price)})</option>
                ))}
              </select>
              <input type="number" min="1" value={checkout.qty} onChange={(e) => setCheckout({ ...checkout, qty: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <input required placeholder="Nama Pelanggan" value={checkout.customerName} onChange={(e) => setCheckout({ ...checkout, customerName: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <input required placeholder="Alamat Antar / Blok" value={checkout.address} onChange={(e) => setCheckout({ ...checkout, address: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <select value={checkout.payment} onChange={(e) => setCheckout({ ...checkout, payment: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
                <option>Cash</option>
                <option>Transfer</option>
              </select>
              <select value={checkout.delivery} onChange={(e) => setCheckout({ ...checkout, delivery: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
                <option>Diantar</option>
                <option>Diambil di Gerai</option>
              </select>
            </div>
            <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2.5 text-xs font-semibold flex items-center gap-2">
              <Send className="w-4 h-4" /> Checkout ke WA Penjual
            </button>
          </form>

          {/* Rating & Review */}
          <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-3">
            <h4 className="font-bold text-sm">Rating & Review Warga</h4>
            <form onSubmit={submitReview} className="flex flex-wrap gap-2">
              <select value={reviewRating} onChange={(e) => setReviewRating(e.target.value)} className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Bintang</option>)}
              </select>
              <input placeholder="Tulis review warga..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs" />
              <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">Kirim</button>
            </form>
            {(selectedStore.reviews || []).map((r) => (
              <div key={r.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs">
                <span className="font-semibold text-[#C6936B]">{r.rating} ★</span> — {r.text}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL 7: ADUAN WARGA
// ============================================================================
function AduanModule({ aduanList, setAduanList, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', category: 'Keamanan', desc: '' });
  const [replies, setReplies] = useState({});

  const submitAduan = (e) => {
    e.preventDefault();
    setAduanList([
      {
        id: 'ADU-' + Date.now().toString().slice(-4),
        ...form,
        date: new Date().toLocaleDateString('id-ID'),
        status: 'Diterima',
        response: ''
      },
      ...aduanList
    ]);
    setForm({ name: '', category: 'Keamanan', desc: '' });
    notify('Aduan warga terkirim.');
  };

  const updateStatus = (id, status) => {
    if (!isAdmin) return;
    setAduanList(
      aduanList.map((a) =>
        a.id === id ? { ...a, status, response: replies[id] ?? a.response } : a
      )
    );
    notify(`Status aduan diubah menjadi ${status}.`);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submitAduan} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h2 className="font-bold text-base">Aduan Warga</h2>
        <div className="grid sm:grid-cols-3 gap-2.5">
          <input required placeholder="Nama Pelapor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs">
            <option>Keamanan</option>
            <option>Kebersihan</option>
            <option>Infrastruktur</option>
            <option>Lingkungan</option>
          </select>
          <input required placeholder="Deskripsi masalah..." value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
        </div>
        <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">Kirim Aduan</button>
      </form>

      <div className="space-y-2.5">
        {aduanList.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0D9488]">{a.id} • {a.category}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F7EFE8] font-semibold">{a.status}</span>
            </div>
            <p className="font-semibold">{a.desc}</p>
            <p className="text-[#7A726D]">Pelapor: {a.name} • {a.date}</p>
            {a.response && <p className="rounded-2xl bg-[#E6F4F1] text-[#0D9488] p-2.5">Tanggapan RT: {a.response}</p>}
            {isAdmin && (
              <div className="flex flex-wrap gap-2 pt-1">
                <input
                  placeholder="Tanggapan resmi Admin..."
                  value={replies[a.id] ?? a.response}
                  onChange={(e) => setReplies({ ...replies, [a.id]: e.target.value })}
                  className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-1.5"
                />
                <button onClick={() => updateStatus(a.id, 'Diproses')} className="rounded-full bg-[#CFA07A] text-white px-3 py-1.5 font-semibold">Diproses</button>
                <button onClick={() => updateStatus(a.id, 'Selesai')} className="rounded-full bg-[#0D9488] text-white px-3 py-1.5 font-semibold">Selesai</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODUL 8: JADWAL RONDA & BUKU LAPORAN
// ============================================================================
function RondaModule({ rondaSchedule, setRondaSchedule, rondaLogs, setRondaLogs, isAdmin, notify }) {
  const [logForm, setLogForm] = useState({ group: 'Regu A', note: '', status: 'Aman & Kondusif' });

  const updateGroupMembers = (id, members) => {
    if (!isAdmin) return;
    setRondaSchedule(rondaSchedule.map((r) => (r.id === id ? { ...r, members } : r)));
  };

  const addLog = (e) => {
    e.preventDefault();
    setRondaLogs([
      { id: 'rl-' + Date.now(), date: new Date().toLocaleDateString('id-ID'), ...logForm },
      ...rondaLogs
    ]);
    setLogForm({ ...logForm, note: '' });
    notify('Catatan laporan ronda tersimpan.');
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rondaSchedule.map((r) => (
          <div key={r.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#0D9488]">{r.day}</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold">{r.group}</span>
            </div>
            <p className="text-[11px] text-[#7A726D]">{r.area}</p>
            {isAdmin ? (
              <input
                value={r.members}
                onChange={(e) => updateGroupMembers(r.id, e.target.value)}
                onBlur={() => notify(`Jadwal ${r.day} diperbarui.`)}
                className="w-full rounded-xl bg-[#FAF6F2] px-2.5 py-1.5 text-xs border border-[#E6DDD5]"
              />
            ) : (
              <p className="text-xs font-medium">{r.members}</p>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={addLog} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h3 className="font-bold text-sm">Buku Catatan Laporan Ronda</h3>
        <div className="grid sm:grid-cols-3 gap-2.5">
          <select value={logForm.group} onChange={(e) => setLogForm({ ...logForm, group: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
            {rondaSchedule.map((r) => <option key={r.id}>{r.group}</option>)}
          </select>
          <select value={logForm.status} onChange={(e) => setLogForm({ ...logForm, status: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
            <option>Aman & Kondusif</option>
            <option>Ada Temuan / Laporan</option>
          </select>
          <input required placeholder="Catatan situasi malam..." value={logForm.note} onChange={(e) => setLogForm({ ...logForm, note: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
        </div>
        <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">Simpan Laporan Ronda</button>
      </form>

      <div className="space-y-2">
        {rondaLogs.map((l) => (
          <div key={l.id} className="rounded-2xl bg-white p-3.5 border border-[#E6DDD5] text-xs flex justify-between gap-2">
            <div>
              <span className="font-bold">{l.group}</span> ({l.status}) — {l.note}
            </div>
            <span className="text-[#7A726D] shrink-0">{l.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODUL 9: DAFTAR ASET RT & PEMINJAMAN
// ============================================================================
function AssetsModule({ assets, setAssets, assetLoans, setAssetLoans, isAdmin, notify }) {
  const [loanForm, setLoanForm] = useState({ assetId: assets[0]?.id || '', borrower: '', date: '', purpose: '' });
  const [editingAssetId, setEditingAssetId] = useState(null);
  const [newAsset, setNewAsset] = useState({ name: '', category: 'Fasilitas Umum', qty: 1, condition: 'Baik', ownership: 'Milik RT 01 RW 02' });

  const submitLoan = (e) => {
    e.preventDefault();
    const asset = assets.find((a) => a.id === loanForm.assetId);
    setAssetLoans([
      { id: 'LN-' + Date.now().toString().slice(-4), assetName: asset?.name || 'Aset', ...loanForm, status: 'Menunggu Verifikasi' },
      ...assetLoans
    ]);
    setLoanForm({ ...loanForm, borrower: '', purpose: '' });
    notify('Permohonan peminjaman aset dikirim.');
  };

  const approveLoan = (loan) => {
    if (!isAdmin) return;
    setAssetLoans(assetLoans.map((l) => (l.id === loan.id ? { ...l, status: 'Disetujui' } : l)));
    setAssets(assets.map((a) => (a.id === loan.assetId ? { ...a, status: 'Sedang Dipinjam' } : a)));
    notify('Peminjaman aset disetujui.');
  };

  const markAssetReturned = (asset) => {
    if (!isAdmin) return;
    setAssets(assets.map((a) => (a.id === asset.id ? { ...a, status: 'Tersedia' } : a)));
    setAssetLoans(
      assetLoans.map((l) =>
        l.assetId === asset.id && l.status === 'Disetujui'
          ? { ...l, status: 'Dikembalikan' }
          : l
      )
    );
    notify(`${asset.name} telah dikonfirmasi dikembalikan & kembali Tersedia.`);
  };

  const returnLoan = (loan) => {
    if (!isAdmin) return;
    setAssetLoans(assetLoans.map((l) => (l.id === loan.id ? { ...l, status: 'Dikembalikan' } : l)));
    setAssets(assets.map((a) => (a.id === loan.assetId ? { ...a, status: 'Tersedia' } : a)));
    notify(`Peminjaman ${loan.assetName} dikonfirmasi telah dikembalikan.`);
  };

  const saveAsset = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (editingAssetId) {
      setAssets(
        assets.map((a) =>
          a.id === editingAssetId ? { ...a, ...newAsset, qty: Number(newAsset.qty) } : a
        )
      );
      setEditingAssetId(null);
      notify('Data aset RT berhasil diperbarui.');
    } else {
      setAssets([...assets, { id: 'as-' + Date.now(), ...newAsset, qty: Number(newAsset.qty), status: 'Tersedia' }]);
      notify('Aset RT ditambahkan.');
    }
    setNewAsset({ name: '', category: 'Fasilitas Umum', qty: 1, condition: 'Baik', ownership: 'Milik RT 01 RW 02' });
  };

  const startEditAsset = (asset) => {
    setEditingAssetId(asset.id);
    setNewAsset({
      name: asset.name,
      category: asset.category,
      qty: asset.qty,
      condition: asset.condition,
      ownership: asset.ownership || 'Milik RT 01 RW 02'
    });
  };

  const deleteAsset = (id) => {
    if (!isAdmin) return;
    setAssets(assets.filter((a) => a.id !== id));
    if (editingAssetId === id) {
      setEditingAssetId(null);
      setNewAsset({ name: '', category: 'Fasilitas Umum', qty: 1, condition: 'Baik', ownership: 'Milik RT 01 RW 02' });
    }
    notify('Aset RT berhasil dihapus.');
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        {assets.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm">{a.name}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`px-2 py-0.5 rounded-full font-semibold ${a.status === 'Tersedia' ? 'bg-[#E6F4F1] text-[#0D9488]' : 'bg-[#F8ECE2] text-[#C6936B]'}`}>
                  {a.status}
                </span>
                {isAdmin && (
                  <>
                    <button
                      onClick={() => startEditAsset(a)}
                      className="p-1.5 rounded-xl bg-[#F7EFE8] text-[#2D2926]"
                      title="Edit Aset"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteAsset(a.id)}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-600"
                      title="Hapus Aset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
            <p className="text-[#7A726D]">{a.category} • Jumlah: {a.qty} • Kondisi: {a.condition}</p>
            <p className="text-[11px] text-[#7A726D]">Kepemilikan: {a.ownership}</p>
            {isAdmin && a.status === 'Sedang Dipinjam' && (
              <div className="pt-2">
                <button
                  onClick={() => markAssetReturned(a)}
                  className="rounded-full bg-[#0D9488] text-white px-3.5 py-1.5 text-[11px] font-semibold"
                >
                  Tandai Kembali
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {isAdmin && (
        <form onSubmit={saveAsset} className="rounded-3xl bg-[#F7EFE8] p-4 space-y-2.5">
          <p className="text-xs font-bold">{editingAssetId ? 'Edit Data Aset RT' : 'Tambah Aset RT Baru'}</p>
          <div className="grid sm:grid-cols-5 gap-2">
            <input required placeholder="Nama aset" value={newAsset.name} onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
            <input required placeholder="Kategori" value={newAsset.category} onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
            <input type="number" required value={newAsset.qty} onChange={(e) => setNewAsset({ ...newAsset, qty: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
            <select value={newAsset.condition} onChange={(e) => setNewAsset({ ...newAsset, condition: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
              <option>Baik</option>
              <option>Rusak Ringan</option>
              <option>Rusak Berat</option>
            </select>
            <div className="flex gap-1.5">
              <button type="submit" className="flex-1 rounded-full bg-[#CFA07A] text-white text-xs font-semibold py-2">
                {editingAssetId ? 'Simpan' : '+ Aset'}
              </button>
              {editingAssetId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAssetId(null);
                    setNewAsset({ name: '', category: 'Fasilitas Umum', qty: 1, condition: 'Baik', ownership: 'Milik RT 01 RW 02' });
                  }}
                  className="rounded-full bg-white px-3 text-xs font-semibold"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      <form onSubmit={submitLoan} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h3 className="font-bold text-sm">Permohonan Peminjaman Aset RT</h3>
        <div className="grid sm:grid-cols-4 gap-2.5">
          <select value={loanForm.assetId} onChange={(e) => setLoanForm({ ...loanForm, assetId: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">
            {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <input required placeholder="Nama Peminjam" value={loanForm.borrower} onChange={(e) => setLoanForm({ ...loanForm, borrower: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
          <input type="date" required value={loanForm.date} onChange={(e) => setLoanForm({ ...loanForm, date: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
          <input required placeholder="Keperluan" value={loanForm.purpose} onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
        </div>
        <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">Ajukan Pinjam</button>
      </form>

      {assetLoans.length > 0 && (
        <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">
          <h4 className="font-bold">Riwayat Peminjaman</h4>
          {assetLoans.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF6F2] p-2.5 rounded-2xl">
              <div><span className="font-semibold">{l.borrower}</span> pinjam {l.assetName} ({l.date}) — {l.status}</div>
              {isAdmin && l.status === 'Menunggu Verifikasi' && (
                <button onClick={() => approveLoan(l)} className="text-[#0D9488] font-semibold">Setujui</button>
              )}
              {isAdmin && l.status === 'Disetujui' && (
                <button onClick={() => returnLoan(l)} className="text-[#0D9488] font-semibold">Tandai Kembali</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL 10: PANIC BUTTON DARURAT
// ============================================================================
function PanicModule({ panicLogs, setPanicLogs, notify }) {
  const [emergencyType, setEmergencyType] = useState('Keamanan / Kriminal');
  const [locationText, setLocationText] = useState('Mengambil titik lokasi...');

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      setLocationText('RT 01 RW 02, Desa Mijen, Kebonagung, Demak');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocationText(`Lat ${pos.coords.latitude.toFixed(5)}, Lng ${pos.coords.longitude.toFixed(5)}`),
      () => setLocationText('RT 01 RW 02, Desa Mijen, Kebonagung, Demak')
    );
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const triggerPanic = (contact) => {
    const entry = {
      id: 'PAN-' + Date.now().toString().slice(-4),
      type: emergencyType,
      target: contact.name,
      location: locationText,
      time: new Date().toLocaleString('id-ID')
    };
    setPanicLogs([entry, ...panicLogs]);
    notify(`Peringatan darurat disiapkan untuk ${contact.name}.`);
    const msg = `🚨 *PANIC BUTTON MEGANTORO SMART* 🚨\nJenis: ${emergencyType}\nLokasi: ${locationText}\nWaktu: ${entry.time}\nMohon bantuan segera!`;
    window.open(`https://wa.me/${formatWA(contact.wa)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-rose-50 border border-rose-200 p-6 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-rose-600 text-white mx-auto flex items-center justify-center shadow-lg">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="font-bold text-lg text-rose-700">Panic Button Darurat RT 01 RW 02</h2>
        <p className="text-xs text-rose-600 flex items-center justify-center gap-1">
          <MapPin className="w-4 h-4" /> {locationText}
        </p>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {['Keamanan / Kriminal', 'Kebakaran', 'Medis / Ambulans', 'Bencana'].map((t) => (
            <button
              key={t}
              onClick={() => setEmergencyType(t)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold ${
                emergencyType === t ? 'bg-rose-600 text-white' : 'bg-white text-rose-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {EMERGENCY_CONTACTS.map((c) => (
          <button
            key={c.name}
            onClick={() => triggerPanic(c)}
            className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex items-center justify-between hover:border-rose-500 transition text-left"
          >
            <div>
              <p className="font-bold text-sm">{c.name}</p>
              <p className="text-xs text-[#7A726D]">{c.role}</p>
            </div>
            <span className="rounded-full bg-rose-600 text-white px-3.5 py-2 text-xs font-semibold flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> Kirim WA
            </span>
          </button>
        ))}
      </div>

      {panicLogs.length > 0 && (
        <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">
          <h4 className="font-bold">Riwayat Peringatan Darurat</h4>
          {panicLogs.map((p) => (
            <div key={p.id} className="rounded-2xl bg-rose-50/70 p-3">
              <span className="font-bold text-rose-700">{p.type}</span> → {p.target} ({p.time})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODUL 11: GALERI 4 SISI & INTERAKSI WARGA
// ============================================================================
function GalleryModule({ gallery, setGallery, isAdmin, notify }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [photos, setPhotos] = useState(['', '', '', '']);
  const [commentText, setCommentText] = useState({});

  const sideLabels = ['Tampak Depan', 'Tampak Samping', 'Aktivitas', 'Hasil Pembangunan'];

  const handleSidePhoto = (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotos((prev) => prev.map((p, i) => (i === idx ? reader.result : p)));
    };
    reader.readAsDataURL(file);
  };

  const addPost = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setGallery([
      {
        id: 'gal-' + Date.now(),
        title,
        desc,
        date: new Date().toLocaleDateString('id-ID'),
        photos,
        likes: 0,
        comments: []
      },
      ...gallery
    ]);
    setTitle('');
    setDesc('');
    setPhotos(['', '', '', '']);
    notify('Dokumentasi 4 sisi dipublikasikan.');
  };

  const addComment = (id) => {
    const text = (commentText[id] || '').trim();
    if (!text) return;
    setGallery(
      gallery.map((g) => (g.id === id ? { ...g, comments: [...(g.comments || []), text] } : g))
    );
    setCommentText({ ...commentText, [id]: '' });
  };

  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={addPost} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h2 className="font-bold text-sm">Unggah Kegiatan 4 Sisi (Admin)</h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input required placeholder="Judul kegiatan" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
            <input required placeholder="Deskripsi acara" value={desc} onChange={(e) => setDesc(e.target.value)} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {sideLabels.map((lbl, idx) => (
              <label key={lbl} className="rounded-2xl bg-white p-2.5 text-[11px] border border-dashed border-[#CFA07A] cursor-pointer">
                <span className="font-semibold block mb-1">{lbl}</span>
                <input type="file" accept="image/*" onChange={(e) => handleSidePhoto(idx, e)} className="w-full text-[10px]" />
              </label>
            ))}
          </div>
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">Publikasikan</button>
        </form>
      )}

      {gallery.map((g) => (
        <div key={g.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm">{g.title}</h3>
              <p className="text-xs text-[#7A726D]">{g.desc} • {g.date}</p>
            </div>
            {isAdmin && (
              <button onClick={() => setGallery(gallery.filter((x) => x.id !== g.id))} className="text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {sideLabels.map((lbl, idx) => (
              <div key={lbl} className="space-y-1">
                <div className="aspect-square rounded-2xl bg-[#FAF6F2] overflow-hidden flex items-center justify-center">
                  {g.photos?.[idx] ? <img src={g.photos[idx]} alt={lbl} className="w-full h-full object-cover" /> : <Camera className="w-5 h-5 text-[#7A726D]" />}
                </div>
                <p className="text-[10px] text-center text-[#7A726D]">{lbl}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => setGallery(gallery.map((x) => (x.id === g.id ? { ...x, likes: (x.likes || 0) + 1 } : x)))}
              className="rounded-full bg-[#F7EFE8] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-[#0D9488]" /> {g.likes || 0} Suka
            </button>
          </div>
          <div className="flex gap-2">
            <input
              placeholder="Tulis komentar warga..."
              value={commentText[g.id] || ''}
              onChange={(e) => setCommentText({ ...commentText, [g.id]: e.target.value })}
              className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-1.5 text-xs"
            />
            <button onClick={() => addComment(g.id)} className="rounded-full bg-[#0D9488] text-white px-3.5 py-1.5 text-xs font-semibold">Kirim</button>
          </div>
          {(g.comments || []).length > 0 && (
            <div className="space-y-1">
              {g.comments.map((c, i) => (
                <p key={i} className="text-xs bg-[#FAF6F2] px-3 py-1.5 rounded-xl">{c}</p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// MODUL 12: DAFTAR PENGURUS RT
// ============================================================================
function PengurusModule({ pengurus, setPengurus, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', role: '', wa: '', photo: '' });

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const addPengurus = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setPengurus([...pengurus, { id: 'pg-' + Date.now(), ...form }]);
    setForm({ name: '', role: '', wa: '', photo: '' });
    notify('Data pengurus RT ditambahkan.');
  };

  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={addPengurus} className="rounded-3xl bg-[#F7EFE8] p-5 grid sm:grid-cols-4 gap-2.5">
          <input required placeholder="Nama Pengurus" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <input required placeholder="Jabatan" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <input required placeholder="No. WA (08...)" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs" />
          <div className="flex gap-2">
            <input type="file" accept="image/*" onChange={handlePhoto} className="text-[10px] w-full" />
            <button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold shrink-0">+ Tambah</button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {pengurus.map((p) => (
          <div key={p.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-[#F7EFE8] overflow-hidden flex items-center justify-center shrink-0">
              {p.photo ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" /> : <UserCheck className="w-6 h-6 text-[#0D9488]" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-sm truncate">{p.name}</p>
              <p className="text-xs text-[#7A726D] truncate">{p.role}</p>
              <a
                href={`https://wa.me/${formatWA(p.wa)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-[#0D9488]"
              >
                <Phone className="w-3 h-3" /> Hubungi WA
              </a>
            </div>
            {isAdmin && (
              <button onClick={() => setPengurus(pengurus.filter((x) => x.id !== p.id))} className="text-rose-500">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
