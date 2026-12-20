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
  KK: 'megantoro_kk_v2',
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

const DEFAULT_KK_LIST = [
  { id: 'kk-1', noKK: '3321141008040001', headName: 'Bpk. Anto', address: 'Blok / No. 1', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-2', noKK: '3321142411040001', headName: 'Bpk. Yoga', address: 'Blok / No. 2', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-3', noKK: '3321142805071310', headName: 'Bpk. Alhadi', address: 'Blok / No. 3', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-4', noKK: '3321142812050005', headName: 'Bpk. Kapri', address: 'Blok / No. 4', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-5', noKK: '3321142812050005', headName: 'Bpk. Sasmito', address: 'Blok / No. 5', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-6', noKK: '3321142805071306', headName: 'Ibu Surati', address: 'Blok / No. 6', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-7', noKK: '3321142805071305', headName: 'Bpk. Baidi', address: 'Blok / No. 7', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-8', noKK: '3321140707090001', headName: 'Bpk. Wahid LB', address: 'Blok / No. 8', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-9', noKK: '3321142805071309', headName: 'Bpk. Suprapto', address: 'Blok / No. 9', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-10', noKK: '3321142805071308', headName: 'Bpk. Jasmani', address: 'Blok / No. 10', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-11', noKK: '3321142210040001', headName: 'Bpk. Yusman', address: 'Blok / No. 11', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-12', noKK: '3321142210040001', headName: 'Bpk. Syakir', address: 'Blok / No. 12', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-13', noKK: '3321142410840002', headName: 'Bpk. H. Mulhid', address: 'Blok / No. 13', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-14', noKK: '3321141005170002', headName: 'Bpk. Syaeful', address: 'Blok / No. 14', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-15', noKK: '3321141602070003', headName: 'Bpk. Abdul Azis', address: 'Blok / No. 15', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-16', noKK: '3321140301060005', headName: 'Bpk. Siswoyo', address: 'Blok / No. 16', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-17', noKK: '3321140301060005', headName: "Bpk. Dya'ul", address: 'Blok / No. 17', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-18', noKK: '3321140906070001', headName: 'Bpk. Nur Ikhsan', address: 'Blok / No. 18', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-19', noKK: '3321140906070001', headName: 'Bpk. Adit', address: 'Blok / No. 19', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-20', noKK: '3321142205130006', headName: 'Bpk. Sunoto', address: 'Blok / No. 20', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-21', noKK: '3321142712050002', headName: 'Bpk Swarso', address: 'Blok / No. 21', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-22', noKK: '3321142712050002', headName: 'Bpk. Ulinuha', address: 'Blok / No. 22', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-23', noKK: '3321142403040002', headName: 'Bpk. Mahfudhon', address: 'Blok / No. 23', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-24', noKK: '3321142812050005', headName: 'Bpk. Ardi', address: 'Blok / No. 24', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-25', noKK: '3321142812050005', headName: 'Bpk. Rudi', address: 'Blok / No. 25', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-26', noKK: '3321142812050005', headName: 'Bpk. Suyatno', address: 'Blok / No. 26', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-27', noKK: '3321142812050005', headName: 'Bpk. Hadiprayitno', address: 'Blok / No. 27', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-28', noKK: '3321142812050005', headName: 'Bpk. Farkhan', address: 'Blok / No. 28', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-29', noKK: '3321142812050005', headName: 'Bpk. Supriyono', address: 'Blok / No. 29', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-30', noKK: '3321142812050005', headName: 'Bpk. Nasirun', address: 'Blok / No. 30', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-31', noKK: '3321142812050005', headName: 'Bpk. Kaeroni', address: 'Blok / No. 31', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-32', noKK: '3321142812050005', headName: 'Bpk. Edi', address: 'Blok / No. 32', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-33', noKK: '3321142812050005', headName: 'Bpk. Ali Murtadho', address: 'Blok / No. 33', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-34', noKK: '3321142812050005', headName: 'Bpk. Surohadi', address: 'Blok / No. 34', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-35', noKK: '3321142812050005', headName: 'Bpk. Hartono', address: 'Blok / No. 35', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-36', noKK: '3321142812050005', headName: 'Bpk. Abdul Mukhid', address: 'Blok / No. 36', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-37', noKK: '3321142812050005', headName: 'Bpk. Sarno', address: 'Blok / No. 37', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-38', noKK: '3321142812050005', headName: 'Bpk. Joko Susilo', address: 'Blok / No. 38', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-39', noKK: '3321142812050005', headName: 'Ibu. Narsih', address: 'Blok / No. 39', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-40', noKK: '3321142812050005', headName: 'Bpk. Sapto', address: 'Blok / No. 40', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-41', noKK: '3321142812050005', headName: 'Bpk. Sadiman', address: 'Blok / No. 41', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-42', noKK: '3321142812050005', headName: 'Bpk. Didik Stiyawan', address: 'Blok / No. 42', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-43', noKK: '3321142812050005', headName: 'Bpk. Slamet', address: 'Blok / No. 44', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-44', noKK: '3321142812050005', headName: 'Bpk. Warjo', address: 'Blok / No. 45', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-45', noKK: '3321142812050005', headName: 'Bpk. Ali Mahmudi', address: 'Blok / No. 47', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-46', noKK: '3321142812050005', headName: 'Bpk Rifai', address: 'Blok / No. 48', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-47', noKK: '3321142812050005', headName: 'Hj. Lismuati', address: 'Blok / No. 49', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-48', noKK: '3321142812050005', headName: 'H. Rohadi', address: 'Blok / No. 50', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-49', noKK: '3321142812050005', headName: 'Bpk. Sofyan', address: 'Blok / No. 51', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-50', noKK: '3321142812050005', headName: 'Bpk. Sulkhan', address: 'Blok / No. 52', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-51', noKK: '3321142812050005', headName: 'Bpk Luki', address: 'Blok / No. 53', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-52', noKK: '3321142812050005', headName: 'Bpk. Ridwan', address: 'Blok / No. 54', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-53', noKK: '3321142812050005', headName: 'Bpk. Fandi', address: 'Blok / No. 55', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-54', noKK: '3321142812050005', headName: 'Bpk. Taslim', address: 'Blok / No. 56', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-55', noKK: '3321142812050005', headName: 'Bpk. Rokim', address: 'Blok / No. 57', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-56', noKK: '3321142812050005', headName: 'Bpk Suprapto', address: 'Blok / No. 58', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-57', noKK: '3321142812050005', headName: 'Bpk. Ali Makabul', address: 'Blok / No. 59', wa: '', status: 'Tetap', members: [] },
  { id: 'kk-58', noKK: '3321142812050005', headName: 'Bpk. Bagus', address: 'Blok / No. 60', wa: '', status: 'Tetap', members: [] }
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

const DEFAULT_PENGURUS = [
  { id: 'pg-1', name: 'Ketua RT 01 (Belum Diisi)', role: 'Ketua RT 01 RW 02', wa: '6281200000001', photo: '' },
  { id: 'pg-2', name: 'Sekretaris RT (Belum Diisi)', role: 'Sekretaris & Administrasi', wa: '6281200000002', photo: '' },
  { id: 'pg-3', name: 'Bendahara RT (Belum Diisi)', role: 'Bendahara Kas & Jimpitan', wa: '6281200000003', photo: '' }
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
    content: 'Data 58 KK warga RT 01 RW 02 telah dimuat. Silakan Admin melengkapi nomor WA dan anggota keluarga.'
  }
];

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
          .then(() => { audioStartedRef.current = true; })
          .catch(() => {});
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

  const [kkList, setKkList] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.KK, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_KK_LIST;
  });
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

    const handleFirstGesture = () => playWelcomeAudio(false);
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
    const income = kasList.filter((k) => k.type === 'income').reduce((acc, k) => acc + Number(k.amount || 0), 0);
    const expense = kasList.filter((k) => k.type === 'expense').reduce((acc, k) => acc + Number(k.amount || 0), 0);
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
      if (paidWeeks === 4) paidFullCount += 1;
      else unpaidList.push({ ...kk, paidWeeks, shortfall: (4 - paidWeeks) * JIMPITAN_WEEKLY_AMOUNT });
    });

    const targetTotal = kkList.length * 4 * JIMPITAN_WEEKLY_AMOUNT;
    return { totalCollected, targetTotal, paidFullCount, unpaidList };
  }, [jimpitanMap, currentMonthKey, kkList]);

  const activeSuratCount = useMemo(() => suratList.filter((s) => s.status === 'Menunggu Verifikasi').length, [suratList]);
  const openAduanCount = useMemo(() => aduanList.filter((a) => a.status !== 'Selesai').length, [aduanList]);

  const todayRonda = useMemo(() => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const todayName = days[new Date().getDay()];
    return rondaSchedule.find((r) => r.day === todayName) || rondaSchedule[0];
  }, [rondaSchedule]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (loginEmail.trim().toLowerCase() === ADMIN_CREDENTIALS.email && loginPassword === ADMIN_CREDENTIALS.password) {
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
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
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
              <div className="h-full rounded-full bg-[#CFA07A] transition-[width] duration-100 ease-linear" style={{ width: `${splashProgress}%` }} />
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
        .ms-logo-pulse { animation: logoBootPulse 2.4s ease-in-out infinite; }
        .ms-page-enter { animation: fadeSlideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
        .ms-card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .ms-card-hover:active { transform: scale(0.97); }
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
                    active ? 'bg-[#CFA07A] text-white shadow-sm' : 'text-[#2D2926] hover:bg-white/70'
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
                    <h1 className="font-bold text-base sm:text-lg tracking-tight truncate">MEGANTORO SMART</h1>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-medium shrink-0">
                      {isAdmin ? 'ADMIN' : 'WARGA'}
                    </span>
                  </div>
                  <p className="text-xs text-white/85 truncate">RT 01 RW 02 • Desa Mijen, Kebonagung, Demak</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => pullSheetsData(true)}
                  title="Tarik data dari Google Sheets"
                  className="px-2.5 h-10 rounded-2xl bg-white/20 hover:bg-white/30 text-[11px] font-semibold flex items-center gap-1 transition"
                >
                  <span className={`w-2 h-2 rounded-full ${
                    syncStatus === 'syncing' ? 'bg-amber-300 animate-pulse' : syncStatus === 'error' ? 'bg-rose-300' : 'bg-emerald-200'
                  }`} />
                  <span className="hidden sm:inline">{syncStatus === 'syncing' ? 'Sync...' : 'Sheets'}</span>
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
                    <p className="font-bold text-sm truncate">{kkList.length} / {MAX_KK} KK</p>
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
                quickMenuRow1={quickMenuRow1}
                quickMenuRow2={quickMenuRow2}
                quickMenuRow3={quickMenuRow3}
                setActiveTab={navigateTab}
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
          Aplikasi mencatat data administrasi warga yang diinput pengurus/warga: nomor KK, nama kepala keluarga, anggota keluarga, blok/nomor rumah, nomor WhatsApp, catatan jimpitan & buku kas, pengajuan E-Surat, aduan, peminjaman aset, serta titik lokasi darurat saat Panic Button ditekan.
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
          <p className="text-xs sm:text-sm text-[#2D2926]/80 max-w-xl">{announcements[0]?.content}</p>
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

// ============================================================================
// MODUL 2: DATA KK LENGKAP + EDIT NAMA, NO KK, BLOK RUMAH, WA & ANGGOTA KELUARGA
// ============================================================================
function KKModule({ kkList, setKkList, kkRequests, setKkRequests, isAdmin, notify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  const [memberDraft, setMemberDraft] = useState({});
  const [reqForm, setReqForm] = useState({ noKK: '', headName: '', note: '' });

  const filtered = useMemo(
    () =>
      kkList.filter(
        (kk) =>
          (kk.headName.toLowerCase().includes(search.toLowerCase()) ||
            String(kk.noKK || '').toLowerCase().includes(search.toLowerCase()) ||
            String(kk.address || '').toLowerCase().includes(search.toLowerCase()) ||
            (kk.members || []).some((m) => String(m).toLowerCase().includes(search.toLowerCase()))) &&
          (statusFilter === 'Semua' || kk.status === statusFilter)
      ),
    [kkList, search, statusFilter]
  );

  const handleSaveKK = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const members = form.membersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (editingId) {
      setKkList(kkList.map((item) => (item.id === editingId ? { ...item, ...form, members } : item)));
      notify('Data KK, blok rumah, WA, dan anggota keluarga diperbarui.');
      setEditingId(null);
    } else {
      setKkList([...kkList, { id: 'kk-' + Date.now(), ...form, members }]);
      notify('Data Kepala Keluarga berhasil ditambahkan.');
    }
    setForm({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  };

  const addMemberToKK = (kkId, e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const name = (memberDraft[kkId] || '').trim();
    if (!name) return;
    setKkList(
      kkList.map((kk) =>
        kk.id === kkId ? { ...kk, members: [...(kk.members || []), name] } : kk
      )
    );
    setMemberDraft({ ...memberDraft, [kkId]: '' });
    notify(`Anggota "${name}" ditambahkan.`);
  };

  const removeMemberFromKK = (kkId, idx) => {
    if (!isAdmin) return;
    setKkList(
      kkList.map((kk) =>
        kk.id === kkId ? { ...kk, members: (kk.members || []).filter((_, i) => i !== idx) } : kk
      )
    );
    notify('Anggota keluarga dihapus.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Data Kepala Keluarga & Anggota</h2>
          <p className="text-xs text-[#7A726D]">
            Terdaftar: <span className="font-semibold text-[#0D9488]">{kkList.length}</span> KK (Target {MAX_KK} KK)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Cari nama / No. KK / blok / anggota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]"
          />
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

      {isAdmin ? (
        <form onSubmit={handleSaveKK} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">
              {editingId ? 'Edit Data KK, Blok Rumah, WA & Anggota' : 'Input Data KK Baru (Admin)'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ noKK: '', headName: '', address: '', wa: '', status: 'Tetap', membersText: '' });
                }}
                className="text-xs text-rose-600 font-semibold"
              >
                Batal Edit
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="No. KK" value={form.noKK} onChange={(e) => setForm({ ...form, noKK: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Nama Kepala Keluarga" value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input required placeholder="No. Blok / Rumah" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <input placeholder="No. WhatsApp (08...)" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]">
              <option value="Tetap">Tetap</option>
              <option value="Kontrak/Sewa">Kontrak/Sewa</option>
            </select>
            <input placeholder="Anggota keluarga (pisah koma)" value={form.membersText} onChange={(e) => setForm({ ...form, membersText: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2.5 text-xs border border-[#E6DDD5]" />
          </div>
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">
            {editingId ? 'Simpan Perubahan' : '+ Tambah KK'}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setKkRequests([{ id: 'req-' + Date.now(), ...reqForm, date: new Date().toLocaleDateString('id-ID'), status: 'Menunggu' }, ...kkRequests]);
            setReqForm({ noKK: '', headName: '', note: '' });
            notify('Usulan perubahan KK dikirim.');
          }}
          className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3"
        >
          <h3 className="font-bold text-sm">Ajukan Perubahan Data KK / Anggota Keluarga</h3>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input required placeholder="No. KK" value={reqForm.noKK} onChange={(e) => setReqForm({ ...reqForm, noKK: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Nama KK" value={reqForm.headName} onChange={(e) => setReqForm({ ...reqForm, headName: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Rincian perubahan / nama anggota" value={reqForm.note} onChange={(e) => setReqForm({ ...reqForm, note: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
          </div>
          <button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">
            Kirim Usulan
          </button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((kk, idx) => (
          <div key={kk.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2.5 text-xs">
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-[10px] font-semibold text-[#0D9488]">
                  #{idx + 1} • {kk.status} • {(kk.members || []).length} Anggota
                </span>
                <h4 className="font-bold text-sm">{kk.headName}</h4>
                <p className="text-[11px] text-[#7A726D]">No. KK: {kk.noKK}</p>
              </div>
              {isAdmin && (
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingId(kk.id);
                      setForm({
                        noKK: kk.noKK || '',
                        headName: kk.headName || '',
                        address: kk.address || '',
                        wa: kk.wa || '',
                        status: kk.status || 'Tetap',
                        membersText: (kk.members || []).join(', ')
                      });
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="p-1.5 rounded-xl bg-[#F7EFE8]"
                    title="Edit KK"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setKkList(kkList.filter((k) => k.id !== kk.id))}
                    className="p-1.5 rounded-xl bg-rose-50 text-rose-600"
                    title="Hapus KK"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-[#7A726D]">
              Blok/Rumah: <b>{kk.address || '-'}</b> • WA: <b>{kk.wa || 'Belum diisi'}</b>
            </p>

            {(kk.members || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {kk.members.map((m, mIdx) => (
                  <span key={mIdx} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF6F2] border border-[#E6DDD5] text-[11px]">
                    {m}
                    {isAdmin && (
                      <button onClick={() => removeMemberFromKK(kk.id, mIdx)} className="text-rose-500 font-bold">
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}

            {isAdmin && (
              <form onSubmit={(e) => addMemberToKK(kk.id, e)} className="flex gap-1.5 pt-1">
                <input
                  placeholder="+ Tambah anggota keluarga..."
                  value={memberDraft[kk.id] || ''}
                  onChange={(e) => setMemberDraft({ ...memberDraft, [kk.id]: e.target.value })}
                  className="flex-1 rounded-xl bg-[#FAF6F2] px-3 py-1.5 text-[11px] border border-[#E6DDD5]"
                />
                <button type="submit" className="rounded-xl bg-[#0D9488] text-white px-3 py-1.5 text-[11px] font-semibold">
                  Tambah
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function JimpitanModule({ kkList, jimpitanMap, setJimpitanMap, currentMonthKey, isAdmin, notify, setKasList }) {
  const [monthKey, setMonthKey] = useState(currentMonthKey);
  const monthData = jimpitanMap[monthKey] || {};
  const toggleWeek = (kkId, weekIdx) => {
    if (!isAdmin) return notify('Hanya Admin yang dapat mengubah ceklis jimpitan.', 'info');
    const prev = monthData[kkId] || [false, false, false, false];
    setJimpitanMap({ ...jimpitanMap, [monthKey]: { ...monthData, [kkId]: prev.map((v, i) => (i === weekIdx ? !v : v)) } });
  };

  const monthStats = useMemo(() => {
    let totalCollected = 0;
    let paidFull = 0;
    const rows = kkList.map((kk) => {
      const weeks = monthData[kk.id] || [false, false, false, false];
      const paidWeeks = weeks.filter(Boolean).length;
      const paidAmount = paidWeeks * JIMPITAN_WEEKLY_AMOUNT;
      const shortfall = (4 - paidWeeks) * JIMPITAN_WEEKLY_AMOUNT;
      totalCollected += paidAmount;
      if (paidWeeks === 4) paidFull += 1;
      return { kk, weeks, paidWeeks, paidAmount, shortfall };
    });
    const targetTotal = kkList.length * 4 * JIMPITAN_WEEKLY_AMOUNT;
    const pct = targetTotal > 0 ? Math.round((totalCollected / targetTotal) * 100) : 0;
    return { totalCollected, targetTotal, paidFull, unpaidCount: kkList.length - paidFull, pct, rows };
  }, [kkList, monthData]);

  const handleShareWA = () => {
    const lines = [
      `*LAPORAN JIMPITAN RT 01 RW 02*`,
      `Desa Mijen, Kec. Kebonagung, Kab. Demak`,
      `Periode: ${monthKey}`,
      `Total Terkumpul: *${formatIDR(monthStats.totalCollected)}* / ${formatIDR(monthStats.targetTotal)} (${monthStats.pct}%)`,
      `Status Lunas: ${monthStats.paidFull} dari ${kkList.length} KK`,
      `────────────────────`
    ];
    monthStats.rows.forEach((r, idx) => {
      const status = r.paidWeeks === 4 ? 'LUNAS ✅' : `Kurang ${formatIDR(r.shortfall)} (${r.paidWeeks}/4 mgg)`;
      lines.push(`${idx + 1}. ${r.kk.headName}: ${status}`);
    });
    lines.push(`────────────────────`);
    lines.push(`_Terima kasih atas partisipasi warga RT 01 RW 02._`);
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  const handleRemindKK = (row) => {
    const msg = `Assalamu'alaikum ${row.kk.headName}, pengingat iuran Jimpitan RT 01 RW 02 periode ${monthKey}.\n\nStatus saat ini: *${row.paidWeeks}/4 minggu* (${formatIDR(row.paidAmount)}).\nSisa yang belum terbayar: *${formatIDR(row.shortfall)}*.\n\nTerima kasih atas kerja samanya.`;
    window.open(`https://wa.me/${formatWA(row.kk.wa)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#F7EFE8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Jimpitan Warga (Rp 5.000 / Minggu)</h2>
          <p className="text-xs text-[#7A726D]">Periode {monthKey} • Progres {monthStats.pct}%</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
          <button onClick={handleShareWA} className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" /> Share WA
          </button>
          {isAdmin && (
            <button
              onClick={() => {
                setKasList((p) => [{ id: 'kas-' + Date.now(), date: new Date().toISOString().slice(0, 10), type: 'income', category: 'Jimpitan', description: `Rekap Jimpitan ${monthKey}`, amount: monthStats.totalCollected }, ...p]);
                notify('Disinkronkan ke Buku Kas.');
              }}
              className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold"
            >
              Catat Kas
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-3xl bg-[#E6F4F1] p-4"><p className="text-[11px] text-[#0D9488]">Total Terkumpul</p><p className="font-bold text-sm text-[#0D9488]">{formatIDR(monthStats.totalCollected)}</p></div>
        <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4"><p className="text-[11px] text-[#7A726D]">Target Bulanan</p><p className="font-bold text-sm">{formatIDR(monthStats.targetTotal)}</p></div>
        <div className="rounded-3xl bg-[#E6F4F1] p-4"><p className="text-[11px] text-[#0D9488]">KK Lunas (4/4)</p><p className="font-bold text-sm text-[#0D9488]">{monthStats.paidFull} KK</p></div>
        <div className="rounded-3xl bg-[#F8ECE2] p-4"><p className="text-[11px] text-[#C6936B]">Belum Lunas</p><p className="font-bold text-sm text-[#C6936B]">{monthStats.unpaidCount} KK</p></div>
      </div>

      <div className="rounded-3xl bg-white border border-[#E6DDD5] divide-y divide-[#F5EFEA]">
        {monthStats.rows.map((row) => (
          <div key={row.kk.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-semibold">{row.kk.headName}</p>
              <p className="text-[10px] text-[#7A726D]">
                {row.kk.address} • {row.paidWeeks === 4 ? <span className="text-[#0D9488] font-semibold">Lunas</span> : <span className="text-[#C6936B] font-semibold">Kurang {formatIDR(row.shortfall)}</span>}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((w) => (
                  <button key={w} onClick={() => toggleWeek(row.kk.id, w)} className={`w-7 h-7 rounded-xl font-bold ${row.weeks[w] ? 'bg-[#0D9488] text-white' : 'bg-[#F7EFE8]'}`}>
                    {row.weeks[w] ? '✓' : w + 1}
                  </button>
                ))}
              </div>
              {row.paidWeeks < 4 && row.kk.wa && (
                <button onClick={() => handleRemindKK(row)} className="px-2.5 py-1.5 rounded-xl bg-[#F8ECE2] text-[#C6936B] text-[10px] font-semibold">
                  Ingatkan
                </button>
              )}
            </div>
          </div>
        ))}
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
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [storeForm, setStoreForm] = useState({ name: '', category: 'Makanan', wa: '', desc: '' });
  const [prodForm, setProdForm] = useState({ name: '', price: '', type: 'Makanan', photo: '' });
  const [checkout, setCheckout] = useState({ productId: '', qty: 1, customerName: '', address: '', payment: 'Cash', delivery: 'Diantar' });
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
    setStores([{ id: 'st-' + Date.now(), ...storeForm, products: [], reviews: [] }, ...stores]);
    setStoreForm({ name: '', category: 'Makanan', wa: '', desc: '' });
    notify('Gerai M-Food berhasil ditambahkan.');
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!isAdmin || !selectedStore) return;
    const newProd = { id: 'pr-' + Date.now(), ...prodForm, price: Number(prodForm.price) };
    setStores(stores.map((s) => (s.id === selectedStore.id ? { ...s, products: [...(s.products || []), newProd] } : s)));
    setProdForm({ name: '', price: '', type: 'Makanan', photo: '' });
    notify('Produk ditambahkan ke gerai.');
  };

  const deleteProduct = (prodId) => {
    if (!isAdmin || !selectedStore) return;
    setStores(stores.map((s) => (s.id === selectedStore.id ? { ...s, products: (s.products || []).filter((p) => p.id !== prodId) } : s)));
    notify('Produk dihapus.');
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!selectedStore || !reviewText.trim()) return;
    const rev = { id: 'rev-' + Date.now(), rating: Number(reviewRating), text: reviewText.trim() };
    setStores(stores.map((s) => (s.id === selectedStore.id ? { ...s, reviews: [rev, ...(s.reviews || [])] } : s)));
    setReviewText('');
    notify('Review & rating warga tersimpan.');
  };

  const checkoutWA = (e) => {
    e.preventDefault();
    if (!selectedStore) return;
    const prod = (selectedStore.products || []).find((p) => p.id === checkout.productId) || selectedStore.products?.[0];
    if (!prod) return notify('Pilih produk terlebih dahulu.', 'error');
    const total = Number(prod.price) * Number(checkout.qty || 1);
    const msg = `*PESANAN M-FOOD - ${selectedStore.name}*\nProduk: ${prod.name} x${checkout.qty}\nTotal: ${formatIDR(total)}\nNama Pelanggan: ${checkout.customerName}\nAlamat: ${checkout.address}\nPembayaran: ${checkout.payment}\nPengambilan: ${checkout.delivery}`;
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
                <select value={storeForm.category} onChange={(e) => setStoreForm({ ...storeForm, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"><option>Makanan</option><option>Minuman</option><option>Jajanan</option><option>Bahan Pokok</option></select>
                <input required placeholder="WA Penjual (08...)" value={storeForm.wa} onChange={(e) => setStoreForm({ ...storeForm, wa: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
                <input placeholder="Deskripsi singkat" value={storeForm.desc} onChange={(e) => setStoreForm({ ...storeForm, desc: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
              </div>
              <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">+ Tambah Gerai</button>
            </form>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            {stores.map((s) => (
              <div key={s.id} onClick={() => setSelectedStoreId(s.id)} className="cursor-pointer rounded-3xl bg-white p-4 border border-[#E6DDD5] hover:border-[#0D9488] transition space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold">{s.category}</span>
                  <span className="text-xs font-semibold text-[#0D9488] flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-current" /> {s.reviews?.length ? (s.reviews.reduce((a, b) => a + b.rating, 0) / s.reviews.length).toFixed(1) : 'Baru'}</span>
                </div>
                <h4 className="font-bold text-sm">{s.name}</h4>
                <p className="text-xs text-[#7A726D]">{s.desc || 'UMKM warga RT 01 RW 02'}</p>
                <p className="text-[11px] text-[#0D9488] font-medium">{(s.products || []).length} Produk • Masuk Gerai →</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#F7EFE8] p-4 flex items-center justify-between">
            <div>
              <button onClick={() => setSelectedStoreId(null)} className="text-xs text-[#0D9488] font-semibold flex items-center gap-1 mb-1"><ChevronLeft className="w-4 h-4" /> Kembali ke Daftar Gerai</button>
              <h3 className="font-bold text-base">{selectedStore.name}</h3>
              <p className="text-xs text-[#7A726D]">{selectedStore.category} • WA: {selectedStore.wa}</p>
            </div>
            {isAdmin && <button onClick={() => { setStores(stores.filter((x) => x.id !== selectedStore.id)); setSelectedStoreId(null); notify('Gerai dihapus.'); }} className="rounded-full bg-rose-50 text-rose-600 px-3 py-1.5 text-xs font-semibold">Hapus Gerai</button>}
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
                <div className="aspect-video rounded-2xl bg-[#FAF6F2] overflow-hidden flex items-center justify-center">{p.photo ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" /> : <UtensilsCrossed className="w-6 h-6 text-[#C6936B]" />}</div>
                <div className="flex items-start justify-between gap-2"><div><p className="font-bold text-xs">{p.name}</p><p className="text-xs text-[#0D9488] font-semibold">{formatIDR(p.price)}</p></div>{isAdmin && <button onClick={() => deleteProduct(p.id)} className="text-rose-500 p-1"><Trash2 className="w-3.5 h-3.5" /></button>}</div>
              </div>
            ))}
          </div>
          <form onSubmit={checkoutWA} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
            <h4 className="font-bold text-sm">Pesan & Checkout ke WhatsApp Penjual</h4>
            <div className="grid sm:grid-cols-3 gap-2.5">
              <select value={checkout.productId} onChange={(e) => setCheckout({ ...checkout, productId: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs">{(selectedStore.products || []).map((p) => <option key={p.id} value={p.id}>{p.name} ({formatIDR(p.price)})</option>)}</select>
              <input type="number" min="1" value={checkout.qty} onChange={(e) => setCheckout({ ...checkout, qty: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <input required placeholder="Nama Pelanggan" value={checkout.customerName} onChange={(e) => setCheckout({ ...checkout, customerName: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <input required placeholder="Alamat Antar / Blok" value={checkout.address} onChange={(e) => setCheckout({ ...checkout, address: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs" />
              <select value={checkout.payment} onChange={(e) => setCheckout({ ...checkout, payment: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs"><option>Cash</option><option>Transfer</option></select>
              <select value={checkout.delivery} onChange={(e) => setCheckout({ ...checkout, delivery: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs"><option>Diantar</option><option>Diambil di Gerai</option></select>
            </div>
            <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2.5 text-xs font-semibold flex items-center gap-2"><Send className="w-4 h-4" /> Checkout ke WA Penjual</button>
          </form>
          <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-3">
            <h4 className="font-bold text-sm">Rating & Review Warga</h4>
            <form onSubmit={submitReview} className="flex flex-wrap gap-2">
              <select value={reviewRating} onChange={(e) => setReviewRating(e.target.value)} className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Bintang</option>)}</select>
              <input placeholder="Tulis review warga..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs" />
              <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">Kirim</button>
            </form>
            {(selectedStore.reviews || []).map((r) => <div key={r.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs"><span className="font-semibold text-[#C6936B]">{r.rating} ★</span> — {r.text}</div>)}
          </div>
        </div>
      )}
    </div>
  );
}

function AduanModule({ aduanList, setAduanList, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', category: 'Keamanan', desc: '', photo: '' });
  const [replyMap, setReplyMap] = useState({});
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: reader.result }));
    reader.readAsDataURL(file);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setAduanList([{ id: 'ADU-' + Date.now().toString().slice(-4), ...form, date: new Date().toLocaleDateString('id-ID'), status: 'Diterima', comments: [] }, ...aduanList]);
    setForm({ name: '', category: 'Keamanan', desc: '', photo: '' });
    notify('Aduan warga terkirim.');
  };
  const addComment = (aduanId, e) => {
    e.preventDefault();
    const text = (replyMap[aduanId] || '').trim();
    if (!text) return;
    setAduanList(aduanList.map((a) => (a.id === aduanId ? { ...a, comments: [...(a.comments || []), { id: 'cm-' + Date.now(), author: isAdmin ? 'Admin RT' : 'Warga', text, time: new Date().toLocaleString('id-ID') }] } : a)));
    setReplyMap({ ...replyMap, [aduanId]: '' });
    notify('Tanggapan ditambahkan.');
  };
  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h2 className="font-bold text-base">Aduan & Aspirasi Warga</h2>
        <div className="grid sm:grid-cols-3 gap-2.5">
          <input required placeholder="Nama Pelapor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]"><option>Keamanan</option><option>Kebersihan</option><option>Infrastruktur</option><option>Lampu Jalan / Fasilitas</option><option>Lainnya</option></select>
          <input required placeholder="Deskripsi aduan..." value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5]" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-xs border border-[#E6DDD5] font-medium"><Camera className="w-4 h-4 text-[#0D9488]" /><span>{form.photo ? 'Foto Bukti Terpilih' : 'Upload Foto Bukti'}</span><input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" /></label>
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">Kirim Aduan</button>
        </div>
        {form.photo && <img src={form.photo} alt="Preview bukti" className="w-28 h-20 object-cover rounded-2xl border border-[#E6DDD5]" />}
      </form>
      <div className="space-y-3">
        {aduanList.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-3">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2"><span className="px-2 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold text-[10px]">{a.category}</span><span className="text-[10px] text-[#7A726D]">{a.date}</span></div>
                <p className="font-bold text-sm">{a.desc}</p>
                <p className="text-[#7A726D]">Pelapor: {a.name} • Status: <b className="text-[#0D9488]">{a.status}</b></p>
              </div>
              {isAdmin && (
                <div className="flex gap-1.5">
                  {a.status !== 'Diproses' && a.status !== 'Selesai' && <button onClick={() => setAduanList(aduanList.map((x) => (x.id === a.id ? { ...x, status: 'Diproses' } : x)))} className="rounded-full bg-[#F8ECE2] text-[#C6936B] px-3 py-1 font-semibold">Proses</button>}
                  {a.status !== 'Selesai' && <button onClick={() => setAduanList(aduanList.map((x) => (x.id === a.id ? { ...x, status: 'Selesai' } : x)))} className="rounded-full bg-[#0D9488] text-white px-3 py-1 font-semibold">Selesai</button>}
                  <button onClick={() => setAduanList(aduanList.filter((x) => x.id !== a.id))} className="p-1.5 rounded-xl bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              )}
            </div>
            {a.photo && <img src={a.photo} alt="Bukti aduan" className="w-full max-w-xs h-40 object-cover rounded-2xl border border-[#E6DDD5]" />}
            <div className="space-y-2 pt-2 border-t border-[#F5EFEA]">
              {(a.comments || []).map((c) => <div key={c.id} className="rounded-2xl bg-[#FAF6F2] p-2.5"><div className="flex justify-between text-[10px] text-[#7A726D] mb-0.5"><b className="text-[#2D2926]">{c.author}</b><span>{c.time}</span></div><p>{c.text}</p></div>)}
              <form onSubmit={(e) => addComment(a.id, e)} className="flex gap-2">
                <input placeholder="Tulis tanggapan / komentar..." value={replyMap[a.id] || ''} onChange={(e) => setReplyMap({ ...replyMap, [a.id]: e.target.value })} className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs" />
                <button type="submit" className="rounded-full bg-[#0D9488] text-white px-4 py-1.5 text-xs font-semibold">Kirim</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RondaModule({ rondaSchedule, setRondaSchedule, rondaLogs, setRondaLogs, isAdmin, notify }) {
  const [logForm, setLogForm] = useState({ group: rondaSchedule[0]?.group || 'Regu A', status: 'Aman & Terkendali', note: '' });
  const addLog = (e) => {
    e.preventDefault();
    if (!logForm.note.trim()) return;
    setRondaLogs([{ id: 'rl-' + Date.now(), date: new Date().toLocaleString('id-ID'), group: logForm.group, status: logForm.status, note: logForm.note.trim() }, ...rondaLogs]);
    setLogForm({ ...logForm, note: '' });
    notify('Log laporan ronda tersimpan.');
  };
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rondaSchedule.map((r) => (
          <div key={r.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-2">
            <div className="flex justify-between items-center"><b className="text-[#0D9488] text-sm">{r.day}</b><span className="px-2.5 py-0.5 rounded-full bg-[#F8ECE2] text-[#C6936B] font-semibold">{r.group}</span></div>
            {isAdmin ? (
              <div className="space-y-1.5">
                <input value={r.area || ''} onChange={(e) => setRondaSchedule(rondaSchedule.map((x) => (x.id === r.id ? { ...x, area: e.target.value } : x)))} placeholder="Area patroli..." className="w-full rounded-xl bg-[#FAF6F2] px-2.5 py-1.5 text-xs" />
                <input value={r.members} onChange={(e) => setRondaSchedule(rondaSchedule.map((x) => (x.id === r.id ? { ...x, members: e.target.value } : x)))} placeholder="Anggota regu..." className="w-full rounded-xl bg-[#FAF6F2] px-2.5 py-1.5 text-xs" />
              </div>
            ) : (
              <div className="space-y-1"><p className="text-[#0D9488] font-medium flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {r.area || 'Area RT 01 RW 02'}</p><p className="text-[#7A726D]">{r.members}</p></div>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={addLog} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
        <h3 className="font-bold text-sm">Log Patroli & Laporan Ronda Malam</h3>
        <div className="grid sm:grid-cols-3 gap-2.5">
          <select value={logForm.group} onChange={(e) => setLogForm({ ...logForm, group: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]">{rondaSchedule.map((r) => <option key={r.id} value={r.group}>{r.group} ({r.day})</option>)}</select>
          <select value={logForm.status} onChange={(e) => setLogForm({ ...logForm, status: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]"><option>Aman & Terkendali</option><option>Perlu Perhatian</option><option>Ada Kejadian</option></select>
          <input required placeholder="Catatan patroli malam..." value={logForm.note} onChange={(e) => setLogForm({ ...logForm, note: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
        </div>
        <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">Simpan Log Ronda</button>
      </form>
      <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">
        <h4 className="font-bold text-sm">Riwayat Log Ronda</h4>
        {rondaLogs.length === 0 ? <p className="text-[#7A726D]">Belum ada log patroli tercatat.</p> : rondaLogs.map((l) => <div key={l.id} className="rounded-2xl bg-[#FAF6F2] p-3 flex flex-wrap justify-between gap-2"><div><p className="font-semibold">{l.group || 'Regu Ronda'} — <span className="text-[#0D9488]">{l.status || 'Aman'}</span></p><p className="text-[#7A726D]">{l.note}</p></div><span className="text-[10px] text-[#7A726D]">{l.date}</span></div>)}
      </div>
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
  const [gpsLocation, setGpsLocation] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const captureGPS = () => {
    if (!navigator.geolocation) return notify('Perangkat tidak mendukung GPS.', 'error');
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLocation(`https://maps.google.com/?q=${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`);
        setLocLoading(false);
        notify('Lokasi GPS darurat berhasil diambil.');
      },
      () => { setLocLoading(false); notify('Gagal mengambil lokasi GPS.', 'error'); }
    );
  };
  const triggerPanic = (contact) => {
    const timeStr = new Date().toLocaleString('id-ID');
    const locText = gpsLocation || 'Belum diambil (RT 01 RW 02 Desa Mijen)';
    setPanicLogs([{ id: 'PAN-' + Date.now(), type: 'Darurat WA', target: contact.name, location: locText, time: timeStr }, ...panicLogs]);
    notify(`Peringatan darurat dikirim ke ${contact.name}`);
    window.open(`https://wa.me/${formatWA(contact.wa)}?text=${encodeURIComponent(`🚨 *DARURAT RT 01 RW 02 DESA MIJEN!*\nWaktu: ${timeStr}\nLokasi: ${locText}`)}`, '_blank', 'noopener,noreferrer');
  };
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-rose-50 border border-rose-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-bold text-rose-700 text-base">Panic Button Darurat</h2><p className="text-xs text-rose-600">Ambil lokasi GPS lalu kirim peringatan ke kontak darurat.</p></div>
          <button onClick={captureGPS} disabled={locLoading} className="rounded-full bg-white text-rose-700 border border-rose-200 px-4 py-2 text-xs font-semibold flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {locLoading ? 'Mengambil GPS...' : 'Ambil Lokasi GPS'}</button>
        </div>
        {gpsLocation && <p className="text-xs text-[#2D2926] bg-white rounded-2xl px-3.5 py-2 border border-rose-100">Lokasi aktif: <a href={gpsLocation} target="_blank" rel="noopener noreferrer" className="text-[#0D9488] underline font-semibold">{gpsLocation}</a></p>}
        <div className="grid sm:grid-cols-2 gap-2.5">{EMERGENCY_CONTACTS.map((c) => <button key={c.name} onClick={() => triggerPanic(c)} className="rounded-3xl bg-rose-600 hover:bg-rose-700 text-white p-4 text-left transition flex items-center justify-between"><div><p className="font-bold text-sm">{c.name}</p><p className="text-[11px] text-white/85">{c.role}</p></div><Send className="w-4 h-4 shrink-0" /></button>)}</div>
      </div>
      <div className="rounded-3xl bg-white p-4 border border-[#E6DDD5] space-y-2 text-xs">
        <h3 className="font-bold text-sm">Riwayat Log Panic Button</h3>
        {panicLogs.length === 0 ? <p className="text-[#7A726D]">Belum ada riwayat panggilan darurat.</p> : panicLogs.map((log) => <div key={log.id} className="rounded-2xl bg-[#FAF6F2] p-3 flex flex-wrap justify-between gap-2"><div><p className="font-semibold text-rose-700">{log.target}</p><p className="text-[#7A726D]">{log.location}</p></div><span className="text-[10px] text-[#7A726D]">{log.time}</span></div>)}
      </div>
    </div>
  );
}

function GalleryModule({ gallery, setGallery, isAdmin, notify }) {
  const [title, setTitle] = useState('');
  const [photos, setPhotos] = useState(['', '', '', '']);
  const [commentMap, setCommentMap] = useState({});
  const handleUploadSide = (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotos((prev) => prev.map((p, i) => (i === idx ? reader.result : p)));
    reader.readAsDataURL(file);
  };
  const addGallery = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGallery([{ id: 'gal-' + Date.now(), title: title.trim(), date: new Date().toLocaleDateString('id-ID'), photos: photos.filter(Boolean), likes: 0, comments: [] }, ...gallery]);
    setTitle('');
    setPhotos(['', '', '', '']);
    notify('Album Galeri 4 Sisi ditambahkan.');
  };
  const addComment = (galId, e) => {
    e.preventDefault();
    const text = (commentMap[galId] || '').trim();
    if (!text) return;
    setGallery(gallery.map((g) => (g.id === galId ? { ...g, comments: [...(g.comments || []), { id: 'gc-' + Date.now(), author: isAdmin ? 'Admin RT' : 'Warga', text }] } : g)));
    setCommentMap({ ...commentMap, [galId]: '' });
  };
  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={addGallery} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">Tambah Dokumentasi Galeri 4 Sisi (Admin)</h3>
          <input required placeholder="Judul kegiatan RT..." value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-2xl bg-white px-4 py-2 text-xs border border-[#E6DDD5]" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {['Sisi 1 (Depan)', 'Sisi 2 (Kanan)', 'Sisi 3 (Belakang)', 'Sisi 4 (Kiri)'].map((label, idx) => (
              <label key={label} className="cursor-pointer rounded-2xl bg-white border border-dashed border-[#CFA07A] p-3 text-center text-[11px] flex flex-col items-center justify-center gap-1 min-h-[84px] overflow-hidden">
                {photos[idx] ? <img src={photos[idx]} alt={label} className="w-full h-16 object-cover rounded-xl" /> : <><Camera className="w-4 h-4 text-[#0D9488]" /><span className="text-[#7A726D]">{label}</span></>}
                <input type="file" accept="image/*" onChange={(e) => handleUploadSide(idx, e)} className="hidden" />
              </label>
            ))}
          </div>
          <button type="submit" className="rounded-full bg-[#CFA07A] text-white px-5 py-2 text-xs font-semibold">+ Publikasikan Galeri</button>
        </form>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        {gallery.map((g) => (
          <div key={g.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] text-xs space-y-3">
            <div className="flex justify-between items-start">
              <div><b className="text-sm">{g.title}</b><p className="text-[#7A726D] text-[10px]">{g.date}</p></div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setGallery(gallery.map((x) => (x.id === g.id ? { ...x, likes: Number(x.likes || 0) + 1 } : x)))} className="px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5" /> {g.likes || 0}</button>
                {isAdmin && <button onClick={() => setGallery(gallery.filter((x) => x.id !== g.id))} className="p-1.5 rounded-xl bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>}
              </div>
            </div>
            {(g.photos || []).length > 0 && <div className="grid grid-cols-2 gap-2">{g.photos.slice(0, 4).map((p, idx) => <img key={idx} src={p} alt={`${g.title} ${idx + 1}`} className="w-full h-28 object-cover rounded-2xl border border-[#EFE6DE]" />)}</div>}
            <div className="space-y-1.5 pt-2 border-t border-[#F5EFEA]">
              {(g.comments || []).map((c) => <div key={c.id} className="rounded-xl bg-[#FAF6F2] px-2.5 py-1.5"><b>{c.author}:</b> {c.text}</div>)}
              <form onSubmit={(e) => addComment(g.id, e)} className="flex gap-2">
                <input placeholder="Komentar warga..." value={commentMap[g.id] || ''} onChange={(e) => setCommentMap({ ...commentMap, [g.id]: e.target.value })} className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-1.5 text-xs" />
                <button type="submit" className="rounded-full bg-[#0D9488] text-white px-3 py-1 text-xs font-semibold">Kirim</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PengurusModule({ pengurus, setPengurus, isAdmin, notify }) {
  const [form, setForm] = useState({ name: '', role: '', wa: '', photo: '' });
  const [editingId, setEditingId] = useState(null);
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: reader.result }));
    reader.readAsDataURL(file);
  };
  const handleSave = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (editingId) {
      setPengurus(pengurus.map((p) => (p.id === editingId ? { ...p, ...form } : p)));
      setEditingId(null);
      notify('Data pengurus diperbarui.');
    } else {
      setPengurus([...pengurus, { id: 'pg-' + Date.now(), ...form }]);
      notify('Pengurus ditambahkan.');
    }
    setForm({ name: '', role: '', wa: '', photo: '' });
  };
  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={handleSave} className="rounded-3xl bg-[#F7EFE8] p-5 space-y-3">
          <h3 className="font-bold text-sm">{editingId ? 'Edit Data Pengurus RT' : 'Tambah Pengurus RT'}</h3>
          <div className="grid sm:grid-cols-4 gap-2.5">
            <input required placeholder="Nama lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="Jabatan" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
            <input required placeholder="No. WA" value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value })} className="rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5]" />
            <label className="cursor-pointer rounded-2xl bg-white px-3 py-2 text-xs border border-[#E6DDD5] flex items-center justify-center gap-1.5"><Camera className="w-3.5 h-3.5 text-[#0D9488]" /><span>{form.photo ? 'Foto Siap' : 'Foto'}</span><input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" /></label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">{editingId ? 'Simpan Perubahan' : '+ Tambah Pengurus'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', role: '', wa: '', photo: '' }); }} className="rounded-full bg-white px-4 py-2 text-xs font-semibold">Batal</button>}
          </div>
        </form>
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        {pengurus.map((p) => (
          <div key={p.id} className="rounded-3xl bg-white p-4 border border-[#E6DDD5] flex justify-between items-center gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#E6F4F1] overflow-hidden flex items-center justify-center shrink-0">{p.photo ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" /> : <UserCheck className="w-5 h-5 text-[#0D9488]" />}</div>
              <div className="min-w-0"><b className="block truncate">{p.name}</b><p className="text-[#7A726D] truncate">{p.role}</p></div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a href={`https://wa.me/${formatWA(p.wa)}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold">WA</a>
              {isAdmin && (
                <>
                  <button onClick={() => { setEditingId(p.id); setForm({ name: p.name, role: p.role, wa: p.wa, photo: p.photo || '' }); }} className="p-1.5 rounded-xl bg-[#F7EFE8]"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setPengurus(pengurus.filter((x) => x.id !== p.id))} className="p-1.5 rounded-xl bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
