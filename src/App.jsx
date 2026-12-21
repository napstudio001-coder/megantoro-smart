import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Shield,
  Users,
  Wallet,
  FileText,
  Store,
  Calendar,
  AlertCircle,
  Package,
  Camera,
  UserCheck,
  Bell,
  LogIn,
  LogOut,
  RefreshCw,
  Upload,
  CheckCircle2,
  Trash2,
  Edit3,
  Plus,
  Search,
  Share2,
  MapPin,
  Heart,
  MessageSquare,
  Printer,
  X,
  Volume2,
  VolumeX,
  BookOpen,
  UtensilsCrossed,
  MessageSquareWarning,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
}from 'recharts';

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://fwzxhesmrryaljcujhfe.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_y0yjlFKNAHMr8PaJ_7pVg_da04lL5N';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const FEATURE_ICONS = {
  kk: Users,
  jimpitan: Wallet,
  kas: BookOpen,
  surat: FileText,
  mfood: UtensilsCrossed,
  ronda: Calendar,
  aduan: MessageSquareWarning,
  assets: Package,
  gallery: Camera,
  pengurus: UserCheck,
  panic: AlertCircle,
  privasi: ShieldCheck
};

// ============================================================================
// KONFIGURASI & KONSTANTA APLIKASI
// ============================================================================
const MAX_KK = 100;
const JIMPITAN_WEEKLY = 5000;
const ADMIN_AUTH = { email: 'admin@megantoro.id', password: 'rt01rw02' };

const STORAGE_KEYS = {
  KK: 'mg_kk_v2',
  KK_REQ: 'mg_kk_req_v2',
  SURAT: 'mg_surat_v2',
  JIMPITAN: 'mg_jimpitan_v2',
  KAS: 'mg_kas_v2',
  STORES: 'mg_stores_v2',
  ADUAN: 'mg_aduan_v2',
  RONDA: 'mg_ronda_v2',
  RONDA_LOGS: 'mg_ronda_logs_v2',
  ASSETS: 'mg_assets_v2',
  ASSET_LOANS: 'mg_asset_loans_v2',
  GALLERY: 'mg_gallery_v2',
  PENGURUS: 'mg_pengurus_v2',
  PANIC_LOGS: 'mg_panic_logs_v2',
  ANN: 'mg_ann_v2',
  ADMIN: 'mg_admin_v2'
};

const readLS = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeLS = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan error kuota penyimpanan
  }
};

const idr = (n) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(n || 0));

const waFmt = (p) => {
  const digits = String(p || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? '62' + digits.slice(1) : digits;
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

// ============================================================================
// DATA AWAL (58 KK WARGA, ASET RT, RONDA, PENGURUS)
// ============================================================================
const RAW_KK_ROWS = [
  ['Bpk. Anto', '3321141008040001', '01'],
  ['Bpk. Yoga', '3321142411040001', '02'],
  ['Bpk. Alhadi', '3321142805071310', '03'],
  ['Ibu. Surati', '3321142805071306', '04'],
  ['Bpk. Sasmito', '3321142812050005', '05'],
  ['Bpk. Baidi', '3321142805071305', '06'],
  ['Bpk. Wakhid LB', '3321140707090001', '07'],
  ['Bpk. Suprapto', '3321142805071309', '08'],
  ['Bpk. Jasmani', '3321142805071308', '09'],
  ['Bpk. Yusman', '3321142210040001', '10'],
  ['Bpk. Syakir', '3321142210040001', '11'],
  ['Bpk. H. Mukhid', '3321142410840002', '12'],
  ['Bpk. Syaeful', '3321141005170002', '13'],
  ['Bpk. Abdul Azis', '3321141602070003', '14'],
  ['Bpk. Siswoyo', '3321140301060005', '15'],
  ["Bpk. Dya'ul", '3321140301060005', '16'],
  ['Bpk. Nur Ikhsan', '3321140906070001', '17'],
  ['Bpk. Adit', '3321140906070001', '18'],
  ['Bpk. Sunoto', '3321142205130006', '19'],
  ['Bpk. Swarso', '3321142712050002', '20'],
  ['Bpk. Ulinuha', '3321142712050002', '21'],
  ['Bpk. Mahfudhon', '3321142403040002', '22'],
  ['Bpk. Kapri', '3321142812050005', '23'],
  ['Bpk. Ardi', '3321142812050005', '24'],
  ['Bpk. Rudi', '3321142812050005', '25'],
  ['Bpk. Suyatno', '3321142812050005', '26'],
  ['Bpk. Hadiprayitno', '3321142812050005', '27'],
  ['Bpk. Farkhan', '3321142812050005', '28'],
  ['Bpk. Supriyono', '3321142812050005', '29'],
  ['Bpk. Nasirun', '3321142812050005', '30'],
  ['Bpk. Kaeroni', '3321142812050005', '31'],
  ['Bpk. Edi', '3321142812050005', '32'],
  ['Bpk. Ali Murtadho', '3321142812050005', '33'],
  ['Bpk. Surohadi', '3321142812050005', '34'],
  ['Bpk. Hartono', '3321142812050005', '35'],
  ['Bpk. Abdul Mukhid', '3321142812050005', '36'],
  ['Bpk. Sarno', '3321142812050005', '37'],
  ['Bpk. Joko Susilo', '3321142812050005', '38'],
  ['Ibu. Narsih', '3321142812050005', '39'],
  ['Bpk. Sapto', '3321142812050005', '40'],
  ['Bpk. Sadiman', '3321142812050005', '41'],
  ['Bpk. Didik Stiyawan', '3321142812050005', '42'],
  ['Bpk. Slamet', '3321142812050005', '44'],
  ['Bpk. Warjo', '3321142812050005', '45'],
  ['Bpk. Ali Mahmudi', '3321142812050005', '47'],
  ['Bpk. Rifai', '3321142812050005', '48'],
  ['Ibu. Hj. Lismuati', '3321142812050005', '49'],
  ['Bpk. H. Rohadi', '3321142812050005', '50'],
  ['Bpk. Sofyan', '3321142812050005', '51'],
  ['Bpk. Sulkhan', '3321142812050005', '52'],
  ['Bpk. Luki', '3321142812050005', '53'],
  ['Bpk. Ridwan', '3321142812050005', '54'],
  ['Bpk. Fandi', '3321142812050005', '55'],
  ['Bpk. Taslim', '3321142812050005', '56'],
  ['Bpk. Rokim', '3321142812050005', '57'],
  ['Bpk. Suprapto', '3321142812050005', '58'],
  ['Bpk. Ali Makabul', '3321142812050005', '59'],
  ['Bpk. Bagus', '3321142812050005', '60']
];

const DEFAULT_KK = RAW_KK_ROWS.map(([headName, noKK, block], idx) => ({
  id: `kk-${idx + 1}`,
  headName,
  noKK,
  address: `Blok ${block}`,
  wa: '',
  status: 'Tetap',
  members: [headName]
}));

const DEFAULT_ASSETS = [
  { id: 'as-1', name: 'Tenda Terop RT 6x10', category: 'Fasilitas Umum', qty: 2, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-2', name: 'Kursi Plastik Lipat', category: 'Fasilitas Umum', qty: 100, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-3', name: 'Meja Plastik', category: 'Fasilitas Umum', qty: 12, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-4', name: 'Meja Prasmanan', category: 'Fasilitas Umum', qty: 3, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-5', name: 'Sound System Portable', category: 'Elektronik', qty: 1, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-6', name: 'Microphone Wireless', category: 'Elektronik', qty: 2, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-7', name: 'Lampu Sorot Kerja', category: 'Penerangan', qty: 4, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-8', name: 'Kabel Roll 30m', category: 'Penerangan', qty: 3, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-9', name: 'Genset Darurat', category: 'Elektronik', qty: 1, condition: 'Perlu Cek', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-10', name: 'Terpal Besar', category: 'Fasilitas Umum', qty: 4, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-11', name: 'Panci Besar Masak', category: 'Dapur Umum', qty: 4, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-12', name: 'Dandang Nasi', category: 'Dapur Umum', qty: 3, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-13', name: 'Kompor Gas 2 Tungku', category: 'Dapur Umum', qty: 3, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-14', name: 'Tabung LPG 3kg', category: 'Dapur Umum', qty: 4, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-15', name: 'Wajan Penggorengan', category: 'Dapur Umum', qty: 3, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-16', name: 'Bak Air / Tong Plastik', category: 'Kebersihan', qty: 6, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-17', name: 'Gerobak Sampah', category: 'Kebersihan', qty: 2, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-18', name: 'Cangkul & Sekop', category: 'Kebersihan', qty: 6, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-19', name: 'Senter Ronda LED', category: 'Keamanan', qty: 5, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' },
  { id: 'as-20', name: 'Jas Hujan Ronda', category: 'Keamanan', qty: 5, condition: 'Baik', status: 'Tersedia', ownership: 'Milik RT 01' }
];

const DEFAULT_RONDA = [
  { id: 'r-1', day: 'Senin', group: 'Regu A', area: 'Blok 1–10 & Pos Kamling', members: 'Bpk. Anto, Bpk. Yoga, Bpk. Alhadi' },
  { id: 'r-2', day: 'Selasa', group: 'Regu B', area: 'Blok 11–20 & Gang Tengah', members: 'Bpk. Yusman, Bpk. Syakir, Bpk. Syaeful' },
  { id: 'r-3', day: 'Rabu', group: 'Regu C', area: 'Blok 21–30 & Lapangan', members: 'Bpk. Swarso, Bpk. Ardi, Bpk. Rudi' },
  { id: 'r-4', day: 'Kamis', group: 'Regu D', area: 'Blok 31–40 & Perbatasan', members: 'Bpk. Edi, Bpk. Hartono, Bpk. Sarno' },
  { id: 'r-5', day: 'Jumat', group: 'Regu E', area: 'Blok 41–50 & Masjid', members: 'Bpk. Sapto, Bpk. Slamet, H. Rohadi' },
  { id: 'r-6', day: 'Sabtu', group: 'Regu F', area: 'Blok 51–60 & Jalan Utama', members: 'Bpk. Sofyan, Bpk. Ridwan, Bpk. Rokim' },
  { id: 'r-7', day: 'Minggu', group: 'Regu G', area: 'Patroli Keliling Seluruh RT', members: 'Bpk. Suprapto, Bpk. Bagus, Bpk. Mulhid' }
];

const DEFAULT_PENGURUS = [
  { id: 'pg-1', name: 'Ketua RT 01 (Belum Diisi)', role: 'Ketua RT 01 RW 02', wa: '6281200000001', photo: '' },
  { id: 'pg-2', name: 'Sekretaris RT (Belum Diisi)', role: 'Sekretaris & Administrasi', wa: '6281200000002', photo: '' },
  { id: 'pg-3', name: 'Bendahara RT (Belum Diisi)', role: 'Bendahara Kas & Jimpitan', wa: '6281200000003', photo: '' }
];

const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// ============================================================================
// KOMPONEN UTAMA
// ============================================================================
export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const [isAdmin, setIsAdmin] = useState(() => readLS(STORAGE_KEYS.ADMIN, false));
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loginErr, setLoginErr] = useState('');

  const [tab, setTab] = useState(() =>
    window.location.pathname === '/privasi' ? 'privasi' : 'dashboard'
  );
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [toast, setToast] = useState('');
  const [syncState, setSyncState] = useState('idle');

  const [kkList, setKkList] = useState(() => readLS(STORAGE_KEYS.KK, DEFAULT_KK));
  const [kkRequests, setKkRequests] = useState(() => readLS(STORAGE_KEYS.KK_REQ, []));
  const [suratList, setSuratList] = useState(() => readLS(STORAGE_KEYS.SURAT, []));
  const [jimpitanMap, setJimpitanMap] = useState(() => readLS(STORAGE_KEYS.JIMPITAN, {}));
  const [kasList, setKasList] = useState(() => readLS(STORAGE_KEYS.KAS, []));
  const [stores, setStores] = useState(() => readLS(STORAGE_KEYS.STORES, []));
  const [aduanList, setAduanList] = useState(() => readLS(STORAGE_KEYS.ADUAN, []));
  const [ronda, setRonda] = useState(() => readLS(STORAGE_KEYS.RONDA, DEFAULT_RONDA));
  const [rondaLogs, setRondaLogs] = useState(() => readLS(STORAGE_KEYS.RONDA_LOGS, []));
  const [assets, setAssets] = useState(() => readLS(STORAGE_KEYS.ASSETS, DEFAULT_ASSETS));
  const [assetLoans, setAssetLoans] = useState(() => readLS(STORAGE_KEYS.ASSET_LOANS, []));
  const [gallery, setGallery] = useState(() => readLS(STORAGE_KEYS.GALLERY, []));
  const [pengurus, setPengurus] = useState(() => readLS(STORAGE_KEYS.PENGURUS, DEFAULT_PENGURUS));
  const [panicLogs, setPanicLogs] = useState(() => readLS(STORAGE_KEYS.PANIC_LOGS, []));
  const [announcements, setAnnouncements] = useState(() =>
    readLS(STORAGE_KEYS.ANN, [
      {
        id: 'ann-1',
        title: 'Aktivasi Sistem MEGANTORO SMART',
        content: 'Silakan Admin melengkapi data KK, jadwal ronda, aset RT, dan gerai M-Food warga RT 01 RW 02.',
        date: new Date().toISOString().slice(0, 10)
      }
    ])
  );

  // Persist ke localStorage
  useEffect(() => writeLS(STORAGE_KEYS.ADMIN, isAdmin), [isAdmin]);
  useEffect(() => writeLS(STORAGE_KEYS.KK, kkList), [kkList]);
  useEffect(() => writeLS(STORAGE_KEYS.KK_REQ, kkRequests), [kkRequests]);
  useEffect(() => writeLS(STORAGE_KEYS.SURAT, suratList), [suratList]);
  useEffect(() => writeLS(STORAGE_KEYS.JIMPITAN, jimpitanMap), [jimpitanMap]);
  useEffect(() => writeLS(STORAGE_KEYS.KAS, kasList), [kasList]);
  useEffect(() => writeLS(STORAGE_KEYS.STORES, stores), [stores]);
  useEffect(() => writeLS(STORAGE_KEYS.ADUAN, aduanList), [aduanList]);
  useEffect(() => writeLS(STORAGE_KEYS.RONDA, ronda), [ronda]);
  useEffect(() => writeLS(STORAGE_KEYS.RONDA_LOGS, rondaLogs), [rondaLogs]);
  useEffect(() => writeLS(STORAGE_KEYS.ASSETS, assets), [assets]);
  useEffect(() => writeLS(STORAGE_KEYS.ASSET_LOANS, assetLoans), [assetLoans]);
  useEffect(() => writeLS(STORAGE_KEYS.GALLERY, gallery), [gallery]);
  useEffect(() => writeLS(STORAGE_KEYS.PENGURUS, pengurus), [pengurus]);
  useEffect(() => writeLS(STORAGE_KEYS.PANIC_LOGS, panicLogs), [panicLogs]);
  useEffect(() => writeLS(STORAGE_KEYS.ANN, announcements), [announcements]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  // Splash screen 10 detik + audio /welcome.mp3
  useEffect(() => {
    if (!showSplash) return;
    if (!muted) {
      try {
        const audio = new Audio('/welcome.mp3');
        audioRef.current = audio;
        audio.play().catch(() => {});
      } catch {
        // Abaikan jika browser memblokir autoplay
      }
    }
    const start = Date.now();
    const duration = 7000;
    const timer = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setSplashProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setShowSplash(false);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [showSplash, muted]);

  const skipSplash = () => {
    try {
      audioRef.current?.pause();
    } catch {}
    setShowSplash(false);
  };
const SUPABASE_TABLES = [
  'kas_ledger',
  'mfood_products',
  'esurat_requests',
];

const syncFromSheets = async (silent = false) => {
  setSyncState('syncing');
  try {
    const entries = await Promise.all(
      SUPABASE_TABLES.map(async (table) => {
        const { data, error } = await supabase
          .from(table)
          .select('id, payload, updated_at');
        if (error) throw error;
        return [table, data || []];
      })
    );

    const byTable = Object.fromEntries(entries);

    const kasRows = (byTable.kas_ledger || []).map((r) => ({ id: r.id, ...r.payload }));
    if (kasRows.length && typeof setKasList === 'function') {
      setKasList(kasRows);
    }

    const storeRows = (byTable.mfood_products || []).map((r) => ({ id: r.id, ...r.payload }));
    if (storeRows.length && typeof setStores === 'function') {
      setStores(storeRows);
    }

    const suratRows = (byTable.esurat_requests || []).map((r) => ({ id: r.id, ...r.payload }));
    if (suratRows.length && typeof setSuratRequests === 'function') {
      setSuratRequests(suratRows);
    }

    setSyncState('synced');
    if (!silent) notify('Data berhasil ditarik dari Supabase.');
  } catch (err) {
    console.error('Supabase sync error:', err);
    setSyncState('error');
    if (!silent) notify('Gagal sync ke Supabase; data lokal tetap aman.');
  }
};
  useEffect(() => {
  syncFromSheets(true);

  const channel = supabase.channel('megantoro-realtime');
  SUPABASE_TABLES.forEach((table) => {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      () => {
        syncFromSheets(true);
      }
    );
  });

  channel.subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);
const uploadToSheets = async () => {
  if (!isAdmin) return notify('Khusus Admin RT.');
  setSyncState('syncing');
  try {
    const payloadBundle = {
      kk: typeof kk !== 'undefined' ? kk : [],
      surat: typeof surat !== 'undefined' ? surat : [],
      jimpitanMap: typeof jimpitanMap !== 'undefined' ? jimpitanMap : {},
      kas: typeof kasList !== 'undefined' ? kasList : [],
      stores: typeof stores !== 'undefined' ? stores : [],
      aduan: typeof aduan !== 'undefined' ? aduan : [],
      rondaSchedule: typeof rondaSchedule !== 'undefined' ? rondaSchedule : [],
      assets: typeof assets !== 'undefined' ? assets : [],
      pengurus: typeof pengurus !== 'undefined' ? pengurus : [],
      announcements: typeof announcements !== 'undefined' ? announcements : [],
    };

    const rows = [
      { id: 'kas_snapshot', payload: payloadBundle.kas, updated_at: new Date().toISOString() },
    ];

    const { error: kasErr } = await supabase
      .from('kas_ledger')
      .upsert(rows, { onConflict: 'id' });
    if (kasErr) throw kasErr;

    if (Array.isArray(payloadBundle.stores) && payloadBundle.stores.length > 0) {
      const storeRows = payloadBundle.stores.map((item, idx) => ({
        id: String(item?.id ?? `store-${idx + 1}`),
        payload: item,
        updated_at: new Date().toISOString(),
      }));
      const { error: storeErr } = await supabase
        .from('mfood_products')
        .upsert(storeRows, { onConflict: 'id' });
      if (storeErr) throw storeErr;
    }

    setSyncState('synced');
    notify('Data berhasil diupload ke Supabase.');
  } catch (err) {
    console.error('Upload Supabase error:', err);
    setSyncState('error');
    notify('Gagal upload ke Supabase; data lokal tetap aman.');
  }
};
    }
  };

  const uploadToSheets = async () => {
    if (!isAdmin) return notify('Khusus Admin.');
    if (!GAS_URL) {
      notify('Belum ada VITE_GAS_URL; data tetap tersimpan di perangkat.');
      return;
    }
    setSyncState('syncing');
    try {
      const res = await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'syncAll',
          payload: {
            kk: kkList,
            kkRequests,
            surat: suratList,
            jimpitanMap,
            kas: kasList,
            stores,
            aduan: aduanList,
            rondaSchedule: ronda,
            rondaLogs,
            assets,
            assetLoans,
            gallery,
            pengurus,
            panicLogs,
            announcements
          }
        })
      });
      const json = await res.json();
      if (json?.ok) {
        setSyncState('synced');
        notify('Seluruh data berhasil diupload ke Google Sheets.');
      } else {
        setSyncState('error');
        notify('Gagal upload ke Google Sheets.');
      }
    } catch {
      setSyncState('error');
      notify('Kesalahan jaringan saat upload ke Sheets.');
    }
  };

  const monthKey = new Date().toISOString().slice(0, 7);

  const kasSummary = useMemo(() => {
    const income = kasList.filter((k) => k.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
    const expense = kasList.filter((k) => k.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
    return { income, expense, balance: income - expense };
  }, [kasList]);

  const jimpitanTotal = useMemo(() => {
    const m = jimpitanMap[monthKey] || {};
    return kkList.reduce(
      (sum, kk) => sum + ((m[kk.id] || []).filter(Boolean).length * JIMPITAN_WEEKLY),
      0
    );
  }, [jimpitanMap, monthKey, kkList]);

  const pendingSuratCount = suratList.filter((s) => s.status !== 'Disetujui').length;
  const activeAduanCount = aduanList.filter((a) => a.status !== 'Selesai').length;
  const unpaidJimpitanCount = useMemo(() => {
    const m = jimpitanMap[monthKey] || {};
    return kkList.filter((kk) => (m[kk.id] || []).filter(Boolean).length < 4).length;
  }, [jimpitanMap, monthKey, kkList]);

  const notifTotal =
    pendingSuratCount + activeAduanCount + kkRequests.filter((r) => r.status === 'Menunggu').length;

  const todayRonda = useMemo(() => {
    const dayName = DAY_NAMES_ID[new Date().getDay()];
    return ronda.find((r) => r.day === dayName) || ronda[0];
  }, [ronda]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_AUTH.email && pass === ADMIN_AUTH.password) {
      setIsAdmin(true);
      setShowLogin(false);
      setEmail('');
      setPass('');
      setLoginErr('');
      notify('Login Admin berhasil.');
    } else {
      setLoginErr('Email atau password Admin tidak sesuai.');
    }
  };

  if (showSplash) {
    return (
      <div
        onClick={() => {
          if (!muted && audioRef.current) {
            audioRef.current.play().catch(() => {});
          }
        }}
        className="min-h-screen bg-gradient-to-br from-[#73938E] via-[#4C7A75] to-[#2D2926] text-white flex flex-col items-center justify-center p-6 text-center"
      >
        <img
          src="/Logo.jpg"
          alt="Logo MEGANTORO SMART"
          className="w-24 h-24 rounded-3xl object-cover shadow-2xl border-2 border-white/40 mb-5"
        />
        <h1 className="text-xl font-bold tracking-tight">
          Selamat datang Di Kampung Megantoro Digital Smart
        </h1>
        <p className="text-xs text-white/85 mt-1">
          RT 01 RW 02 • Desa Mijen, Kec. Kebonagung, Kab. Demak
        </p>

        <div className="w-full max-w-xs bg-white/20 rounded-full h-2 mt-6 overflow-hidden">
          <div
            className="bg-[#F3D5BD] h-full transition-all duration-150"
            style={{ width: `${splashProgress}%` }}
          />
        </div>
        <p className="text-[11px] text-white/75 mt-2">Memuat sistem... {splashProgress}%</p>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
              if (audioRef.current) audioRef.current.pause();
            }}
            className="px-4 py-2 rounded-full bg-white/15 text-xs flex items-center gap-1.5"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? 'Suara Mati' : 'Suara Aktif'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              skipSplash();
            }}
            className="px-5 py-2 rounded-full bg-[#CFA07A] text-white text-xs font-semibold"
          >
            Lewati
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Beranda', icon: Shield },
    { id: 'kk', label: 'Data KK', icon: Users },
    { id: 'jimpitan', label: 'Jimpitan', icon: Wallet },
    { id: 'kas', label: 'Buku Kas', icon: Wallet },
    { id: 'surat', label: 'E-Surat', icon: FileText },
    { id: 'mfood', label: 'M-Food', icon: Store },
    { id: 'ronda', label: 'Jadwal Ronda', icon: Calendar },
    { id: 'aduan', label: 'Aduan Warga', icon: AlertCircle },
    { id: 'assets', label: 'Aset RT', icon: Package },
    { id: 'gallery', label: 'Galeri 4 Sisi', icon: Camera },
    { id: 'pengurus', label: 'Pengurus RT', icon: UserCheck },
    { id: 'panic', label: 'Panic Button', icon: AlertCircle },
    { id: 'privasi', label: 'Privasi', icon: Shield }
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#2D2926] pb-24 lg:pb-8">
      {toast && (
        <div className="fixed top-4 right-4 z-50 rounded-2xl bg-[#2D2926] text-white text-xs px-4 py-3 shadow-xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="rounded-b-[2rem] bg-gradient-to-r from-[#73938E] to-[#0D9488] text-white p-5 shadow-md">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/Logo.jpg"
                alt="Logo"
                className="w-11 h-11 rounded-2xl object-cover border border-white/40 bg-white/10"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base sm:text-lg leading-tight">MEGANTORO SMART</h1>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-semibold">
                    {isAdmin ? 'ADMIN' : 'WARGA'}
                  </span>
                </div>
                <p className="text-[11px] text-white/85">
                  RT 01 RW 02 • Desa Mijen, Kebonagung, Demak
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={syncFromSheets}
                className="px-2.5 py-1.5 rounded-xl bg-white/20 text-[11px] font-semibold flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />
                Sheets
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={uploadToSheets}
                  className="px-2.5 py-1.5 rounded-xl bg-white/20 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowNotifDrawer(true)}
                className="relative p-2 rounded-xl bg-white/20"
                aria-label="Notifikasi"
              >
                <Bell className="w-4 h-4" />
                {notifTotal > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold flex items-center justify-center">
                    {notifTotal}
                  </span>
                )}
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsAdmin(false);
                    notify('Keluar dari Mode Admin.');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white text-[#2D2926] text-[11px] font-semibold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowLogin(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#CFA07A] text-white text-[11px] font-semibold flex items-center gap-1"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Admin
                </button>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <div
              onClick={() => setTab('kas')}
              className="cursor-pointer rounded-2xl bg-[#F7EFE8] text-[#2D2926] p-3.5 flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] text-[#7A726D]">Saldo Kas RT Terkini</p>
                <p className="font-bold text-base">{idr(kasSummary.balance)}</p>
                <p className="text-[11px] text-[#0D9488]">Jimpitan: {idr(jimpitanTotal)}</p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold">
                Kas Aktif
              </span>
            </div>

            <div
              onClick={() => setTab('kk')}
              className="cursor-pointer rounded-2xl bg-[#F7EFE8] text-[#2D2926] p-3.5 flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] text-[#7A726D]">KK Terdaftar (Kapasitas {MAX_KK})</p>
                <p className="font-bold text-base">
                  {kkList.length} / {MAX_KK} KK
                </p>
                <p className="text-[11px] text-[#C6936B]">E-Surat Menunggu: {pendingSuratCount}</p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#FDECEC] text-rose-600 font-semibold">
                {unpaidJimpitanCount} Belum Lunas
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Layout Desktop Sidebar + Konten */}
      <div className="max-w-6xl mx-auto p-4 grid lg:grid-cols-[230px_1fr] gap-4">
        <aside className="hidden lg:block space-y-1 bg-white rounded-3xl p-3 border border-[#E6DDD5] h-fit sticky top-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold text-left ${
                  active ? 'bg-[#0D9488] text-white' : 'text-[#2D2926] hover:bg-[#FAF6F2]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="space-y-4">
          {tab === 'dashboard' && (
            <DashboardView
              todayRonda={todayRonda}
              announcements={announcements}
              setAnnouncements={setAnnouncements}
              isAdmin={isAdmin}
              notify={notify}
              setTab={setTab}
              kkCount={kkList.length}
              jimpitanTotal={jimpitanTotal}
              storesCount={stores.length}
              assetsCount={assets.length}
              pendingSuratCount={pendingSuratCount}
              activeAduanCount={activeAduanCount}
              gallery={gallery}
              stores={stores}
            />
          )}

          {tab === 'kk' && (
            <KKModule
              kkList={kkList}
              setKkList={setKkList}
              kkRequests={kkRequests}
              setKkRequests={setKkRequests}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'jimpitan' && (
            <JimpitanModule
              kkList={kkList}
              jimpitanMap={jimpitanMap}
              setJimpitanMap={setJimpitanMap}
              monthKey={monthKey}
              kasList={kasList}
              setKasList={setKasList}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'kas' && (
            <KasModule
              kasList={kasList}
              setKasList={setKasList}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'surat' && (
            <SuratModule
              suratList={suratList}
              setSuratList={setSuratList}
              pengurus={pengurus}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'mfood' && (
            <MFoodModule
              stores={stores}
              setStores={setStores}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'ronda' && (
            <RondaModule
              ronda={ronda}
              setRonda={setRonda}
              rondaLogs={rondaLogs}
              setRondaLogs={setRondaLogs}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'aduan' && (
            <AduanModule
              aduanList={aduanList}
              setAduanList={setAduanList}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'assets' && (
            <AssetsModule
              assets={assets}
              setAssets={setAssets}
              assetLoans={assetLoans}
              setAssetLoans={setAssetLoans}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'gallery' && (
            <GalleryModule
              gallery={gallery}
              setGallery={setGallery}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'pengurus' && (
            <PengurusModule
              pengurus={pengurus}
              setPengurus={setPengurus}
              isAdmin={isAdmin}
              notify={notify}
            />
          )}

          {tab === 'panic' && (
            <PanicModule
              pengurus={pengurus}
              panicLogs={panicLogs}
              setPanicLogs={setPanicLogs}
              notify={notify}
            />
          )}

          {tab === 'privasi' && <PrivasiModule />}
        </main>
      </div>

      {/* Bottom Nav Mobile */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl bg-[#F7EFE8]/95 border border-white shadow-xl p-2 flex justify-around text-[11px]">
        {[
          { id: 'dashboard', label: 'Beranda' },
          { id: 'kk', label: 'Warga & Kas' },
          { id: 'mfood', label: 'M-Food' },
          { id: 'surat', label: 'Layanan' }
        ].map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setTab(n.id === 'kk' && tab === 'kk' ? 'kas' : n.id)}
            className={`px-4 py-1.5 rounded-2xl font-semibold ${
              tab === n.id ? 'bg-[#CFA07A] text-white' : 'text-[#7A726D]'
            }`}
          >
            {n.label}
          </button>
        ))}
      </nav>

      {/* Drawer Notifikasi */}
      {showNotifDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-full max-w-sm bg-[#FAF6F2] h-full p-5 space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Notifikasi RT</h2>
              <button type="button" onClick={() => setShowNotifDrawer(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl bg-white p-3 text-xs space-y-1 border border-[#E6DDD5]">
              <b>Jimpitan Belum Lunas:</b> {unpaidJimpitanCount} KK
            </div>
            <div className="rounded-2xl bg-white p-3 text-xs space-y-1 border border-[#E6DDD5]">
              <b>E-Surat Menunggu:</b> {pendingSuratCount} pengajuan
            </div>
            <div className="rounded-2xl bg-white p-3 text-xs space-y-1 border border-[#E6DDD5]">
              <b>Aduan Aktif:</b> {activeAduanCount} laporan
            </div>
            <div className="rounded-2xl bg-white p-3 text-xs space-y-1 border border-[#E6DDD5]">
              <b>Usulan Perubahan KK:</b>{' '}
              {kkRequests.filter((r) => r.status === 'Menunggu').length} usulan
            </div>
          </div>
        </div>
      )}

      {/* Modal Login Admin */}
      {showLogin && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm rounded-3xl bg-[#FAF6F2] p-5 space-y-3 shadow-2xl"
          >
            <h2 className="font-bold text-base">Login Admin RT 01 RW 02</h2>
            <input
              type="email"
              required
              placeholder="Email Admin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl bg-white px-4 py-2.5 text-xs border border-[#E6DDD5]"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="w-full rounded-2xl bg-white px-4 py-2.5 text-xs border border-[#E6DDD5]"
            />
            {loginErr && <p className="text-xs text-rose-600">{loginErr}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-[#CFA07A] text-white py-2.5 text-xs font-semibold"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setShowLogin(false)}
              className="w-full py-1 text-xs text-[#7A726D]"
            >
              Batal
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. DASHBOARD VIEW
// ============================================================================
function DashboardView({
  todayRonda,
  announcements,
  setAnnouncements,
  isAdmin,
  notify,
  setTab,
  kkCount,
  jimpitanTotal,
  storesCount,
  assetsCount,
  pendingSuratCount,
  activeAduanCount,
  gallery,
  stores
}) {
  const [annForm, setAnnForm] = useState({ title: '', content: '' });

  const tiles = [
    { id: 'kk', label: 'Data KK', badge: `${kkCount}/${MAX_KK}` },
    { id: 'jimpitan', label: 'Jimpitan', badge: idr(jimpitanTotal) },
    { id: 'kas', label: 'Buku Kas', badge: 'Kas RT' },
    { id: 'surat', label: 'E-Surat', badge: `${pendingSuratCount} Tunggu` },
    { id: 'mfood', label: 'M-Food', badge: `${storesCount} Gerai` },
    { id: 'ronda', label: 'Jadwal Ronda', badge: todayRonda?.group || 'Regu' },
    { id: 'aduan', label: 'Aduan Warga', badge: `${activeAduanCount} Aktif` },
    { id: 'assets', label: 'Aset RT', badge: `${assetsCount} Jenis` },
    { id: 'gallery', label: 'Galeri 4 Sisi', badge: `${gallery.length} Album` },
    { id: 'pengurus', label: 'Pengurus RT', badge: 'Struktur' },
    { id: 'panic', label: 'Panic Button', badge: 'Darurat' },
    { id: 'privasi', label: 'Kebijakan Privasi', badge: '/privasi' }
  ];

  const addAnnouncement = (e) => {
    e.preventDefault();
    if (!isAdmin || !annForm.title.trim()) return;
    setAnnouncements([
      {
        id: 'ann-' + Date.now(),
        title: annForm.title.trim(),
        content: annForm.content.trim(),
        date: new Date().toISOString().slice(0, 10)
      },
      ...announcements
    ]);
    setAnnForm({ title: '', content: '' });
    notify('Pengumuman dipublikasikan.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-br from-[#F3D5BD] to-[#CFA07A] p-5 shadow-sm">
        <span className="inline-block px-3 py-1 rounded-full bg-white/80 text-[11px] font-semibold">
          Ronda Malam Ini: {todayRonda?.day} • {todayRonda?.group}
        </span>
        <h2 className="font-bold text-lg mt-2">{announcements[0]?.title}</h2>
        <p className="text-xs text-[#2D2926]/85 mt-1">{announcements[0]?.content}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={() => setTab('surat')}
            className="rounded-full bg-[#2D2926] text-white px-4 py-2 text-xs font-semibold"
          >
            Ajukan E-Surat
          </button>
          <button
            type="button"
            onClick={() => setTab('panic')}
            className="rounded-full bg-rose-600 text-white px-4 py-2 text-xs font-semibold"
          >
            Panic Button
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 text-left hover:border-[#0D9488] transition"
          >  {(() => {
    const Icon = FEATURE_ICONS[t.id] || t.icon;
    return Icon ? (
      <div className="w-10 h-10 rounded-2xl bg-[#E6F4F1] flex items-center justify-center text-[#0D9488] mb-1">
        <Icon className="w-5 h-5" />
      </div>
    ) : null;
  })()}
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF6F2] text-[#0D9488] font-semibold">
              {t.badge}
            </span>
            <p className="font-bold text-xs mt-2">{t.label}</p>
          </button>
        ))}
      </div>

      {/* Sorotan Galeri & M-Food */}
      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Sorotan Galeri & M-Food</h3>
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className="text-xs text-[#0D9488] font-semibold"
          >
            Lihat Semua
          </button>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {gallery.slice(0, 2).map((g) => (
            <div key={g.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs">
              <b>{g.title}</b>
              <p className="text-[11px] text-[#7A726D]">{g.date} • Galeri 4 Sisi</p>
            </div>
          ))}
          {stores.slice(0, 1).map((s) => (
            <div key={s.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs">
              <b>{s.name}</b>
              <p className="text-[11px] text-[#7A726D]">M-Food • {s.category}</p>
            </div>
          ))}
          {gallery.length === 0 && stores.length === 0 && (
            <p className="text-xs text-[#7A726D] col-span-3">
              Belum ada sorotan galeri atau gerai M-Food.
            </p>
          )}
        </div>
      </div>

      {/* Pengumuman */}
      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-3">
        <h3 className="font-bold text-sm">Pengumuman Warga</h3>
        {isAdmin && (
          <form onSubmit={addAnnouncement} className="grid sm:grid-cols-3 gap-2">
            <input
              required
              placeholder="Judul pengumuman"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            />
            <input
              required
              placeholder="Isi pengumuman"
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
              className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            />
            <button className="rounded-full bg-[#0D9488] text-white px-4 py-2 text-xs font-semibold">
              Publikasikan
            </button>
          </form>
        )}
        <div className="space-y-2">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs">
              <div className="flex justify-between">
                <b>{a.title}</b>
                <span className="text-[#7A726D]">{a.date}</span>
              </div>
              <p className="text-[#7A726D] mt-1">{a.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. DATA KK (58 KK + EDIT NAMA, NO KK, BLOK, WA, ANGGOTA + USULAN WARGA)
// ============================================================================
function KKModule({ kkList, setKkList, kkRequests, setKkRequests, isAdmin, notify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    headName: '',
    noKK: '',
    address: '',
    wa: '',
    status: 'Tetap',
    membersText: ''
  });
  const [reqForm, setReqForm] = useState({ noKK: '', headName: '', note: '' });

  const filtered = useMemo(
    () =>
      kkList.filter((k) => {
        const matchStatus = statusFilter === 'Semua' || k.status === statusFilter;
        const q = search.toLowerCase();
        const matchQ =
          String(k.headName || '').toLowerCase().includes(q) ||
          String(k.noKK || '').toLowerCase().includes(q) ||
          String(k.address || '').toLowerCase().includes(q);
        return matchStatus && matchQ;
      }),
    [kkList, search, statusFilter]
  );

  const resetForm = () => {
    setEditingId(null);
    setForm({ headName: '', noKK: '', address: '', wa: '', status: 'Tetap', membersText: '' });
  };

  const handleSaveKK = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const members = form.membersText
      ? form.membersText.split(',').map((s) => s.trim()).filter(Boolean)
      : [form.headName.trim()];

    if (editingId) {
      setKkList(
        kkList.map((k) =>
          k.id === editingId
            ? {
                ...k,
                headName: form.headName.trim(),
                noKK: form.noKK.trim(),
                address: form.address.trim(),
                wa: form.wa.trim(),
                status: form.status,
                members
              }
            : k
        )
      );
      notify('Data KK diperbarui.');
      resetForm();
      return;
    }

    if (kkList.length >= MAX_KK) {
      return notify(`Kapasitas maksimal ${MAX_KK} KK tercapai.`);
    }

    setKkList([
      ...kkList,
      {
        id: 'kk-' + Date.now(),
        headName: form.headName.trim(),
        noKK: form.noKK.trim(),
        address: form.address.trim(),
        wa: form.wa.trim(),
        status: form.status,
        members
      }
    ]);
    notify('KK baru ditambahkan.');
    resetForm();
  };

  const startEditKK = (k) => {
    setEditingId(k.id);
    setForm({
      headName: k.headName || '',
      noKK: k.noKK || '',
      address: k.address || '',
      wa: k.wa || '',
      status: k.status || 'Tetap',
      membersText: (k.members || [k.headName]).join(', ')
    });
  };

  const addMemberQuick = (kkId) => {
    if (!isAdmin) return;
    const name = window.prompt('Nama anggota keluarga baru:');
    if (!name || !name.trim()) return;
    setKkList(
      kkList.map((k) =>
        k.id === kkId ? { ...k, members: [...(k.members || []), name.trim()] } : k
      )
    );
    notify('Anggota keluarga ditambahkan.');
  };

  const submitRequest = (e) => {
    e.preventDefault();
    setKkRequests([
      {
        id: 'req-' + Date.now(),
        ...reqForm,
        status: 'Menunggu',
        date: new Date().toISOString().slice(0, 10)
      },
      ...kkRequests
    ]);
    setReqForm({ noKK: '', headName: '', note: '' });
    notify('Usulan perubahan data KK dikirim ke Admin.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 flex flex-wrap gap-2 items-center justify-between">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#7A726D] absolute left-3 top-2.5" />
          <input
            placeholder="Cari Nama KK, No. KK, atau Blok..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#FAF6F2] text-xs border border-[#E6DDD5]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
        >
          <option>Semua</option>
          <option>Tetap</option>
          <option>Kontrak-Sewa</option>
        </select>
      </div>

      {isAdmin && (
        <form
          onSubmit={handleSaveKK}
          className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-3 gap-2.5"
        >
          <input
            required
            placeholder="Nama Kepala Keluarga"
            value={form.headName}
            onChange={(e) => setForm({ ...form, headName: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="No. KK (16 digit)"
            value={form.noKK}
            onChange={(e) => setForm({ ...form, noKK: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="No. Blok Rumah (mis. Blok 1)"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            placeholder="No. WA (08...)"
            value={form.wa}
            onChange={(e) => setForm({ ...form, wa: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          >
            <option>Tetap</option>
            <option>Kontrak-Sewa</option>
          </select>
          <input
            placeholder="Anggota keluarga (pisah koma)"
            value={form.membersText}
            onChange={(e) => setForm({ ...form, membersText: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <div className="sm:col-span-3 flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold"
            >
              {editingId ? 'Simpan Perubahan KK' : '+ Tambah KK'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold border border-[#E6DDD5]"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      <div className="space-y-2">
        {filtered.map((k, idx) => (
          <div
            key={k.id}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div>
              <b>
                {idx + 1}. {k.headName}
              </b>
              <p className="text-[11px] text-[#7A726D]">
                No. KK: {k.noKK} • {k.address} • WA: {k.wa || '-'} • {k.status}
              </p>
              <p className="text-[11px] text-[#0D9488]">
                Anggota ({(k.members || []).length}): {(k.members || []).join(', ')}
              </p>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addMemberQuick(k.id)}
                  className="px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold"
                >
                  + Anggota
                </button>
                <button
                  type="button"
                  onClick={() => startEditKK(k)}
                  className="px-2.5 py-1 rounded-full bg-[#FAF6F2] border border-[#E6DDD5] font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setKkList(kkList.filter((x) => x.id !== k.id))}
                  className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-semibold"
                >
                  Hapus
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Usulan Perubahan KK oleh Warga */}
      <form
        onSubmit={submitRequest}
        className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-2"
      >
        <h3 className="font-bold text-sm">Ajukan Perubahan Data KK (Warga)</h3>
        <div className="grid sm:grid-cols-3 gap-2">
          <input
            required
            placeholder="No. KK"
            value={reqForm.noKK}
            onChange={(e) => setReqForm({ ...reqForm, noKK: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
          />
          <input
            required
            placeholder="Nama KK"
            value={reqForm.headName}
            onChange={(e) => setReqForm({ ...reqForm, headName: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
          />
          <input
            required
            placeholder="Rincian perubahan (blok/WA/anggota)"
            value={reqForm.note}
            onChange={(e) => setReqForm({ ...reqForm, note: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
          />
        </div>
        <button className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">
          Kirim Usulan
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 3. JIMPITAN (CEKLIS 4 MINGGU + SHARE WA LENGKAP + PENGINGAT WA + KAS)
// ============================================================================
function JimpitanModule({
  kkList,
  jimpitanMap,
  setJimpitanMap,
  monthKey: defaultMonth,
  kasList,
  setKasList,
  isAdmin,
  notify
}) {
  const [monthKey, setMonthKey] = useState(defaultMonth);
  const monthData = jimpitanMap[monthKey] || {};

  const stats = useMemo(() => {
    const target = kkList.length * 4 * JIMPITAN_WEEKLY;
    let paidCount = 0;
    let lunasKK = 0;
    kkList.forEach((kk) => {
      const weeks = monthData[kk.id] || [false, false, false, false];
      const cnt = weeks.filter(Boolean).length;
      paidCount += cnt;
      if (cnt === 4) lunasKK += 1;
    });
    const total = paidCount * JIMPITAN_WEEKLY;
    const pct = target > 0 ? Math.round((total / target) * 100) : 0;
    return { total, target, lunasKK, belumLunasKK: kkList.length - lunasKK, pct };
  }, [kkList, monthData]);

  const toggleWeek = (kkId, weekIdx) => {
    if (!isAdmin) return notify('Centang jimpitan khusus Admin.');
    const cur = monthData[kkId] || [false, false, false, false];
    const next = cur.map((v, i) => (i === weekIdx ? !v : v));
    setJimpitanMap({
      ...jimpitanMap,
      [monthKey]: { ...monthData, [kkId]: next }
    });
  };

  const shareWA = () => {
    const lines = kkList.map((kk, i) => {
      const weeks = monthData[kk.id] || [false, false, false, false];
      const cnt = weeks.filter(Boolean).length;
      const amt = cnt * JIMPITAN_WEEKLY;
      const status =
        cnt === 4 ? 'LUNAS ✅' : `Kurang ${idr((4 - cnt) * JIMPITAN_WEEKLY)}`;
      return `${i + 1}. ${kk.headName} (${kk.address}) - ${idr(amt)} [${status}]`;
    });
    const msg = [
      `📊 *LAPORAN JIMPITAN RT 01 RW 02*`,
      `Periode: ${monthKey}`,
      `Total Terkumpul: ${idr(stats.total)} / ${idr(stats.target)} (${stats.pct}%)`,
      `KK Lunas: ${stats.lunasKK} | Belum Lunas: ${stats.belumLunasKK}`,
      ``,
      ...lines
    ].join('\n');
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
  };

  const syncToKas = () => {
    if (!isAdmin) return;
    if (stats.total <= 0) return notify('Total jimpitan masih Rp 0.');
    setKasList([
      {
        id: 'kas-jimp-' + monthKey,
        date: new Date().toISOString().slice(0, 10),
        type: 'income',
        category: 'Jimpitan',
        description: `Setoran Jimpitan RT (${monthKey})`,
        amount: stats.total
      },
      ...kasList.filter((k) => k.id !== 'kas-jimp-' + monthKey)
    ]);
    notify(`Total Jimpitan ${idr(stats.total)} dicatat ke Buku Kas.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-sm">Jimpitan Warga (Rp 5.000/minggu)</h2>
          <input
            type="month"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            className="rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E6DDD5]"
          />
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={syncToKas}
              className="rounded-full bg-[#CFA07A] text-white px-3.5 py-1.5 text-xs font-semibold"
            >
              Catat Kas
            </button>
          )}
          <button
            type="button"
            onClick={shareWA}
            className="rounded-full bg-[#0D9488] text-white px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share WA
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-white p-3 border border-[#E6DDD5]">
          <p className="text-[11px] text-[#7A726D]">Total Terkumpul</p>
          <p className="font-bold text-sm text-[#0D9488]">{idr(stats.total)}</p>
        </div>
        <div className="rounded-2xl bg-white p-3 border border-[#E6DDD5]">
          <p className="text-[11px] text-[#7A726D]">Target Bulanan</p>
          <p className="font-bold text-sm">{idr(stats.target)}</p>
        </div>
        <div className="rounded-2xl bg-white p-3 border border-[#E6DDD5]">
          <p className="text-[11px] text-[#7A726D]">KK Lunas (4/4)</p>
          <p className="font-bold text-sm text-[#0D9488]">{stats.lunasKK}</p>
        </div>
        <div className="rounded-2xl bg-white p-3 border border-[#E6DDD5]">
          <p className="text-[11px] text-[#7A726D]">Belum Lunas</p>
          <p className="font-bold text-sm text-rose-600">{stats.belumLunasKK}</p>
        </div>
      </div>

      <div className="w-full bg-[#E6DDD5] rounded-full h-2.5 overflow-hidden">
        <div className="bg-[#0D9488] h-full" style={{ width: `${stats.pct}%` }} />
      </div>

      <div className="space-y-2">
        {kkList.map((kk) => {
          const weeks = monthData[kk.id] || [false, false, false, false];
          const cnt = weeks.filter(Boolean).length;
          const waNum = waFmt(kk.wa);
          return (
            <div
              key={kk.id}
              className="rounded-2xl bg-white border border-[#E6DDD5] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <b>{kk.headName}</b>
                <p className="text-[11px] text-[#7A726D]">
                  {kk.address} • {cnt}/4 minggu ({idr(cnt * JIMPITAN_WEEKLY)})
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleWeek(kk.id, idx)}
                    className={`w-7 h-7 rounded-lg font-bold ${
                      weeks[idx] ? 'bg-[#0D9488] text-white' : 'bg-[#FAF6F2] border border-[#E6DDD5]'
                    }`}
                  >
                    {weeks[idx] ? '✓' : idx + 1}
                  </button>
                ))}
                {cnt < 4 && waNum && (
                  <a
                    href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                      `Assalamu'alaikum ${kk.headName}, pengingat iuran Jimpitan RT 01 RW 02 periode ${monthKey} (${cnt}/4 minggu).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold"
                  >
                    Ingatkan
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 4. BUKU KAS RT (GRAFIK + TAMBAH + EDIT + HAPUS + KOREKSI SALDO CEPAT)
// ============================================================================
function KasModule({ kasList, setKasList, isAdmin, notify }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'income',
    category: 'Kas RT',
    description: '',
    amount: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [targetBalance, setTargetBalance] = useState('');
  const [adjustNote, setAdjustNote] = useState('Koreksi / Penyesuaian Saldo Kas RT');

  const summary = useMemo(() => {
    const income = kasList
      .filter((k) => k.type === 'income')
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    const expense = kasList
      .filter((k) => k.type === 'expense')
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    return { income, expense, balance: income - expense };
  }, [kasList]);

  const chartData = useMemo(() => {
    const map = {};
    kasList.forEach((k) => {
      const m = String(k.date || '').slice(0, 7) || '2026-12';
      if (!map[m]) map[m] = { month: m, income: 0, expense: 0 };
      if (k.type === 'income') map[m].income += Number(k.amount || 0);
      else map[m].expense += Number(k.amount || 0);
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [kasList]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      type: 'income',
      category: 'Kas RT',
      description: '',
      amount: ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const amt = Number(form.amount || 0);
    if (amt <= 0) return notify('Nominal harus lebih dari 0.');

    if (editingId) {
      setKasList(
        kasList.map((k) =>
          k.id === editingId
            ? { ...k, ...form, description: form.description.trim(), amount: amt }
            : k
        )
      );
      notify('Transaksi kas diperbarui.');
      resetForm();
      return;
    }

    setKasList([
      {
        id: 'kas-' + Date.now(),
        ...form,
        description: form.description.trim(),
        amount: amt
      },
      ...kasList
    ]);
    notify('Transaksi kas disimpan.');
    resetForm();
  };

  const handleQuickAdjust = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const target = Number(targetBalance);
    if (Number.isNaN(target)) return notify('Masukkan nominal target saldo.');
    const diff = target - summary.balance;
    if (diff === 0) return notify('Saldo sudah sesuai.');
    setKasList([
      {
        id: 'kas-adj-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        type: diff > 0 ? 'income' : 'expense',
        category: 'Koreksi Saldo',
        description: adjustNote.trim() || 'Koreksi Saldo Kas RT',
        amount: Math.abs(diff)
      },
      ...kasList
    ]);
    setTargetBalance('');
    notify('Saldo kas berhasil disesuaikan.');
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-3xl bg-[#E6F4F1] p-4">
          <p className="text-xs text-[#7A726D]">Pemasukan</p>
          <p className="font-bold text-lg text-[#0D9488]">{idr(summary.income)}</p>
        </div>
        <div className="rounded-3xl bg-[#FDECEC] p-4">
          <p className="text-xs text-[#7A726D]">Pengeluaran</p>
          <p className="font-bold text-lg text-rose-600">{idr(summary.expense)}</p>
        </div>
        <div className="rounded-3xl bg-[#F7EFE8] p-4">
          <p className="text-xs text-[#7A726D]">Saldo Kas</p>
          <p className="font-bold text-lg">{idr(summary.balance)}</p>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="income" name="Pemasukan" fill="#0D9488" radius={[8, 8, 0, 0]} />
            <Bar dataKey="expense" name="Pengeluaran" fill="#CFA07A" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {isAdmin && (
        <>
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-5 gap-2"
          >
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            >
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
            <input
              required
              placeholder="Keterangan"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Nominal"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            />
            <div className="flex gap-1.5">
              <button
                type="submit"
                className="flex-1 rounded-full bg-[#0D9488] text-white px-3 py-2 text-xs font-semibold"
              >
                {editingId ? 'Update' : 'Simpan'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full bg-white px-3 py-2 text-xs font-semibold"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <form
            onSubmit={handleQuickAdjust}
            className="rounded-3xl bg-white border border-[#E6DDD5] p-4 grid sm:grid-cols-4 gap-2 items-center"
          >
            <div className="text-xs">
              <b>Koreksi Saldo Cepat</b>
              <p className="text-[11px] text-[#7A726D]">Buat entri selisih otomatis.</p>
            </div>
            <input
              type="number"
              required
              placeholder="Target Saldo (Rp)"
              value={targetBalance}
              onChange={(e) => setTargetBalance(e.target.value)}
              className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            />
            <input
              placeholder="Catatan koreksi"
              value={adjustNote}
              onChange={(e) => setAdjustNote(e.target.value)}
              className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            />
            <button className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">
              Sesuaikan Saldo
            </button>
          </form>
        </>
      )}

      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-2">
        <h3 className="font-bold text-sm">Riwayat Transaksi Kas ({kasList.length})</h3>
        {kasList.length === 0 ? (
          <p className="text-xs text-[#7A726D]">Belum ada transaksi.</p>
        ) : (
          kasList.map((k) => (
            <div
              key={k.id}
              className="flex flex-wrap justify-between items-center gap-2 bg-[#FAF6F2] p-3 rounded-2xl text-xs"
            >
              <div>
                <b>{k.description}</b>
                <p className="text-[11px] text-[#7A726D]">
                  {k.date} • {k.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={
                    k.type === 'income' ? 'font-bold text-[#0D9488]' : 'font-bold text-rose-600'
                  }
                >
                  {k.type === 'income' ? '+' : '-'}
                  {idr(k.amount)}
                </span>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(k.id);
                        setForm({
                          date: k.date,
                          type: k.type,
                          category: k.category || 'Kas RT',
                          description: k.description || '',
                          amount: String(k.amount || '')
                        });
                      }}
                      className="px-2.5 py-1 rounded-full bg-white border border-[#E6DDD5] font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setKasList(kasList.filter((x) => x.id !== k.id))}
                      className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-semibold"
                    >
                      Hapus
                    </button>
                  </>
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
// 5. E-SURAT (PENGAJUAN + PERSETUJUAN + PREVIEW/CETAK SURAT RESMI)
// ============================================================================
function SuratModule({ suratList, setSuratList, pengurus, isAdmin, notify }) {
  const [form, setForm] = useState({
    applicantName: '',
    nik: '',
    type: 'Surat Keterangan Domisili',
    purpose: ''
  });
  const [previewSurat, setPreviewSurat] = useState(null);

  const ketuaName = pengurus[0]?.name || 'Ketua RT 01 RW 02';

  const submitSurat = (e) => {
    e.preventDefault();
    setSuratList([
      {
        id: 'SRT-' + Date.now().toString().slice(-5),
        ...form,
        status: 'Menunggu',
        signedBy: '',
        date: new Date().toISOString().slice(0, 10)
      },
      ...suratList
    ]);
    setForm({ applicantName: '', nik: '', type: 'Surat Keterangan Domisili', purpose: '' });
    notify('Pengajuan E-Surat terkirim.');
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={submitSurat}
        className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-2 gap-2.5"
      >
        <h2 className="sm:col-span-2 font-bold text-sm">Ajukan E-Surat Online</h2>
        <input
          required
          placeholder="Nama Pemohon"
          value={form.applicantName}
          onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="NIK / No. KK"
          value={form.nik}
          onChange={(e) => setForm({ ...form, nik: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        >
          <option>Surat Keterangan Domisili</option>
          <option>Surat Keterangan Tidak Mampu (SKTM)</option>
          <option>Pengantar KTP / KK</option>
          <option>Surat Keterangan Usaha</option>
        </select>
        <input
          required
          placeholder="Keperluan"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <button className="sm:col-span-2 rounded-full bg-[#CFA07A] text-white py-2 text-xs font-semibold">
          Kirim Pengajuan
        </button>
      </form>

      <div className="space-y-2">
        {suratList.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs"
          >
            <div>
              <b>{s.type}</b> ({s.id})
              <p className="text-[11px] text-[#7A726D]">
                {s.applicantName} • {s.date} • Status: <b>{s.status}</b>
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewSurat(s)}
                className="px-3 py-1 rounded-full bg-[#FAF6F2] border border-[#E6DDD5] font-semibold"
              >
                Preview / Cetak
              </button>
              {isAdmin && s.status !== 'Disetujui' && (
                <button
                  type="button"
                  onClick={() => {
                    setSuratList(
                      suratList.map((x) =>
                        x.id === s.id ? { ...x, status: 'Disetujui', signedBy: ketuaName } : x
                      )
                    );
                    notify('E-Surat disetujui.');
                  }}
                  className="px-3 py-1 rounded-full bg-[#0D9488] text-white font-semibold"
                >
                  Setujui
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {previewSurat && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 shadow-2xl">
            <div className="text-center border-b pb-3">
              <p className="text-xs font-bold uppercase">Rukun Tetangga 01 / Rukun Warga 02</p>
              <p className="text-xs text-[#7A726D]">Desa Mijen, Kec. Kebonagung, Kab. Demak</p>
              <h3 className="font-bold text-base mt-2 underline">{previewSurat.type}</h3>
              <p className="text-[11px] text-[#7A726D]">No: {previewSurat.id}</p>
            </div>
            <div className="text-xs space-y-2 leading-relaxed">
              <p>Pengurus RT 01 RW 02 menerangkan bahwa:</p>
              <p>
                <b>Nama:</b> {previewSurat.applicantName}
                <br />
                <b>NIK / No. KK:</b> {previewSurat.nik}
                <br />
                <b>Keperluan:</b> {previewSurat.purpose}
              </p>
              <p>Status: <b>{previewSurat.status}</b></p>
            </div>
            <div className="flex justify-between items-end pt-4 text-xs">
              <div className="text-[#7A726D]">Tanggal: {previewSurat.date}</div>
              <div className="text-center">
                <p>Mengetahui,</p>
                <p className="font-bold mt-8">{previewSurat.signedBy || ketuaName}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-full bg-[#0D9488] text-white text-xs font-semibold flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak
              </button>
              <button
                type="button"
                onClick={() => setPreviewSurat(null)}
                className="px-4 py-2 rounded-full bg-[#FAF6F2] text-xs font-semibold"
              >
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
// 6. M-FOOD UMKM (GERAI + PRODUK + FOTO + CHECKOUT WA + RATING)
// ============================================================================
function MFoodModule({ stores, setStores, isAdmin, notify }) {
  const [activeStoreId, setActiveStoreId] = useState(null);
  const [storeForm, setStoreForm] = useState({ name: '', category: 'Makanan', wa: '', desc: '' });
  const [prodForm, setProdForm] = useState({ name: '', price: '', photo: '' });
  const [orderForm, setOrderForm] = useState({
    productId: '',
    qty: 1,
    customer: '',
    address: '',
    payment: 'Cash',
    delivery: 'Diantar'
  });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
const [cart, setCart] = useState([]);

const addToCart = (product) => {
  setCart((prev) => {
    const existing = prev.find((item) => item.id === product.id);
    if (existing) {
      return prev.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      );
    }
    return [...prev, { ...product, qty: 1 }];
  });
  notify?.(`${product.name} ditambahkan ke keranjang.`);
};

const updateCartQty = (productId, delta) => {
  setCart((prev) =>
    prev
      .map((item) =>
        item.id === productId ? { ...item, qty: item.qty + delta } : item
      )
      .filter((item) => item.qty > 0)
  );
};

const cartTotal = useMemo(
  () => cart.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0),
  [cart]
);

  const activeStore = stores.find((s) => s.id === activeStoreId) || null;

  const addStore = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setStores([
      {
        id: 'st-' + Date.now(),
        ...storeForm,
        products: [],
        reviews: []
      },
      ...stores
    ]);
    setStoreForm({ name: '', category: 'Makanan', wa: '', desc: '' });
    notify('Gerai M-Food ditambahkan.');
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!isAdmin || !activeStore) return;
    const prod = {
      id: 'pr-' + Date.now(),
      name: prodForm.name.trim(),
      price: Number(prodForm.price || 0),
      photo: prodForm.photo
    };
    setStores(
      stores.map((s) =>
        s.id === activeStore.id ? { ...s, products: [...(s.products || []), prod] } : s
      )
    );
    setProdForm({ name: '', price: '', photo: '' });
    notify('Produk ditambahkan.');
  };

  const checkoutWA = (e) => {
    e.preventDefault();
    if (!activeStore) return;
    if (cart.length === 0) {
      return notify?.('Pilih minimal 1 produk ke keranjang dulu.');
    }

    const itemsText = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.qty}x) = ${idr(Number(item.price || 0) * item.qty)}`
      )
      .join('\n');

    const msg = [
      `Halo *${activeStore.name}*, saya mau pesan:`,
      itemsText,
      `- Total: ${idr(cartTotal)}`,
      `- Nama: ${orderForm.customer}`,
      `- Alamat: ${orderForm.address}`,
      `- Pembayaran: ${orderForm.payment}`,
      `- Pengambilan: ${orderForm.delivery}`
    ].join('\n');

    const phone = String(activeStore.wa || '').replace(/\D/g, '').replace(/^0/, '62');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const addReview = (e) => {
    e.preventDefault();
    if (!activeStore) return;
    setStores(
      stores.map((s) =>
        s.id === activeStore.id
          ? {
              ...s,
              reviews: [
                { id: 'rev-' + Date.now(), rating: Number(reviewForm.rating), comment: reviewForm.comment },
                ...(s.reviews || [])
              ]
            }
          : s
      )
    );
    setReviewForm({ rating: 5, comment: '' });
    notify('Ulasan tersimpan.');
  };

  if (activeStore) {
    const revs = activeStore.reviews || [];
    const avgRating = revs.length
      ? (revs.reduce((a, b) => a + Number(b.rating || 0), 0) / revs.length).toFixed(1)
      : 'Baru';
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveStoreId(null)}
            className="text-xs font-semibold text-[#0D9488]"
          >
            ← Kembali ke Daftar Gerai
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setStores(stores.filter((s) => s.id !== activeStore.id));
                setActiveStoreId(null);
              }}
              className="text-xs text-rose-600 font-semibold"
            >
              Hapus Gerai
            </button>
          )}
        </div>

        <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4">
          <h2 className="font-bold text-base">{activeStore.name}</h2>
          <p className="text-xs text-[#7A726D]">
            {activeStore.category} • Rating: ⭐ {avgRating}
          </p>
          <p className="text-xs mt-1">{activeStore.desc}</p>
        </div>

        {isAdmin && (
          <form onSubmit={addProduct} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-3 gap-2">
            <input
              required
              placeholder="Nama Produk"
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Harga (Rp)"
              value={prodForm.price}
              onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
              className="rounded-2xl bg-white px-3 py-2 text-xs"
            />
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const url = await fileToDataUrl(e.target.files?.[0]);
                setProdForm({ ...prodForm, photo: url });
              }}
              className="rounded-2xl bg-white px-3 py-1.5 text-xs"
            />
            <button className="sm:col-span-3 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold">
              + Tambah Produk
            </button>
          </form>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          {(activeStore.products || []).map((p) => (
            <div key={p.id} className="rounded-2xl bg-white border border-[#E6DDD5] p-3 flex gap-3 items-center">
              {p.photo && (
                <img src={p.photo} alt={p.name} className="w-16 h-16 rounded-xl object-cover" />
              )}
              <div className="flex-1 text-xs">
                <b>{p.name}</b>
                <p className="text-[#0D9488] font-bold">{idr(p.price)}</p>
              </div>
              <button
  type="button"
  onClick={() => addToCart(p)}
  className="shrink-0 rounded-full bg-[#E6F4F1] text-[#0D9488] px-3 py-1.5 text-xs font-bold border border-[#0D9488]/20 active:scale-95 transition"
>
  + Keranjang
</button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    setStores(
                      stores.map((s) =>
                        s.id === activeStore.id
                          ? { ...s, products: (s.products || []).filter((x) => x.id !== p.id) }
                          : s
                      )
                    )
                  }
                  className="text-xs text-rose-600"
                >
                  Hapus
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={checkoutWA} className="rounded-3xl bg-white border border-[#E6DDD5] p-4 grid sm:grid-cols-2 gap-2">
          <h3 className="sm:col-span-2 font-bold text-sm">Pesan & Checkout WA</h3>
<div className="sm:col-span-2 space-y-2">
<div className="flex items-center justify-between">
<span className="text-xs font-bold text-[#2D2926]">
Keranjang Belanja ({cart.reduce((a, b) => a + b.qty, 0)} item)
</span>
{cart.length > 0 && (
<button
type="button"
onClick={() => setCart([])}
className="text-[11px] text-rose-600 font-semibold"
>
Kosongkan
</button>
)}
</div>
{cart.length === 0 ? (
<p className="text-xs text-[#7A726D] bg-[#FAF6F2] p-3 rounded-2xl text-center">
Belum ada produk dipilih. Tekan <b>+ Keranjang</b> pada menu di atas.
</p>
) : (
<div className="space-y-2">
{cart.map((item) => (
<div
key={item.id}
className="flex items-center justify-between gap-2 bg-[#FAF6F2] p-2.5 rounded-2xl text-xs"
>
<div className="min-w-0">
<p className="font-bold text-[#2D2926] truncate">{item.name}</p>
<p className="text-[11px] text-[#0D9488] font-semibold">
{idr(item.price)} x {item.qty} = {idr(item.price * item.qty)}
</p>
</div>
<div className="flex items-center gap-1.5 shrink-0">
<button
type="button"
onClick={() => updateCartQty(item.id, -1)}
className="w-7 h-7 rounded-full bg-white border border-[#E6DDD5] font-bold text-[#2D2926]"
>
-
</button>
<span className="w-5 text-center font-bold">{item.qty}</span>
<button
type="button"
onClick={() => updateCartQty(item.id, 1)}
className="w-7 h-7 rounded-full bg-[#0D9488] text-white font-bold"
>
+
</button>
</div>
</div>
))}
<div className="flex justify-between items-center pt-2 px-1 border-t border-[#E6DDD5] text-sm font-bold">
<span>Total</span>
<span className="text-[#0D9488]">{idr(cartTotal)}</span>
</div>
</div>
)}
</div>

          <input
            required
            placeholder="Nama Pelanggan"
            value={orderForm.customer}
            onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5] w-full min-w-0 box-border"
          />
          <input
            required
            placeholder="Alamat / Blok"
            value={orderForm.address}
            onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5] w-full min-w-0 box-border"
          />
          <select
            value={orderForm.payment}
            onChange={(e) => setOrderForm({ ...orderForm, payment: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5] w-full min-w-0 box-border"
          >
            <option>Cash</option>
            <option>Transfer</option>
          </select>
          <select
            value={orderForm.delivery}
            onChange={(e) => setOrderForm({ ...orderForm, delivery: e.target.value })}
            className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5] w-full min-w-0 box-border"
          >
            <option>Diantar</option>
            <option>Diambil di Gerai</option>
          </select>
          <button className="sm:col-span-2 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold">
            Pesan via WhatsApp
          </button>
        </form>

        <form onSubmit={addReview} className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-2">
          <h3 className="font-bold text-sm">Rating & Ulasan Warga</h3>
          <div className="flex gap-2">
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
              className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Bintang
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Tulis ulasan..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="flex-1 rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
            />
            <button className="rounded-full bg-[#CFA07A] text-white px-4 py-2 text-xs font-semibold">
              Kirim
            </button>
          </div>
          {revs.map((rv) => (
            <div key={rv.id} className="rounded-xl bg-[#FAF6F2] p-2.5 text-xs">
              ⭐ {rv.rating} — {rv.comment}
            </div>
          ))}
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={addStore} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-2 gap-2">
          <h2 className="sm:col-span-2 font-bold text-sm">Tambah Gerai M-Food</h2>
          <input
            required
            placeholder="Nama Gerai"
            value={storeForm.name}
            onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <select
            value={storeForm.category}
            onChange={(e) => setStoreForm({ ...storeForm, category: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          >
            <option>Makanan</option>
            <option>Minuman</option>
            <option>Jajanan</option>
            <option>Bahan Pokok</option>
          </select>
          <input
            required
            placeholder="No. WA Penjual"
            value={storeForm.wa}
            onChange={(e) => setStoreForm({ ...storeForm, wa: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            placeholder="Deskripsi singkat"
            value={storeForm.desc}
            onChange={(e) => setStoreForm({ ...storeForm, desc: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <button className="sm:col-span-2 rounded-full bg-[#CFA07A] text-white py-2 text-xs font-semibold">
            + Tambah Gerai
          </button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {stores.map((s) => (
          <div
            key={s.id}
            onClick={() => setActiveStoreId(s.id)}
            className="cursor-pointer rounded-3xl bg-white border border-[#E6DDD5] p-4 hover:border-[#0D9488]"
          >
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF6F2] text-[#0D9488] font-semibold">
              {s.category}
            </span>
            <h3 className="font-bold text-sm mt-1.5">{s.name}</h3>
            <p className="text-xs text-[#7A726D]">{s.desc || 'UMKM Warga RT 01'}</p>
            <p className="text-[11px] text-[#0D9488] mt-2 font-semibold">
              {(s.products || []).length} Produk • Masuk Gerai →
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 7. JADWAL RONDA (AREA PATROLI + EDIT + LOG RONDA MALAM)
// ============================================================================
function RondaModule({ ronda, setRonda, rondaLogs, setRondaLogs, isAdmin, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ group: '', area: '', members: '' });
  const [logForm, setLogForm] = useState({
    group: 'Regu A',
    status: 'Aman & Terkendali',
    note: ''
  });

  const saveEdit = (id) => {
    setRonda(ronda.map((r) => (r.id === id ? { ...r, ...editForm } : r)));
    setEditingId(null);
    notify('Jadwal ronda diperbarui.');
  };

  const addLog = (e) => {
    e.preventDefault();
    setRondaLogs([
      {
        id: 'rl-' + Date.now(),
        ...logForm,
        time: new Date().toLocaleString('id-ID')
      },
      ...rondaLogs
    ]);
    setLogForm({ ...logForm, note: '' });
    notify('Log patroli ronda tercatat.');
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h2 className="font-bold text-sm">Jadwal Ronda 7 Hari</h2>
        {ronda.map((r) => (
          <div key={r.id} className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 text-xs">
            {editingId === r.id ? (
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  value={editForm.group}
                  onChange={(e) => setEditForm({ ...editForm, group: e.target.value })}
                  className="rounded-xl bg-[#FAF6F2] px-3 py-1.5 border border-[#E6DDD5]"
                />
                <input
                  value={editForm.area}
                  onChange={(e) => setEditForm({ ...editForm, area: e.target.value })}
                  className="rounded-xl bg-[#FAF6F2] px-3 py-1.5 border border-[#E6DDD5]"
                />
                <input
                  value={editForm.members}
                  onChange={(e) => setEditForm({ ...editForm, members: e.target.value })}
                  className="rounded-xl bg-[#FAF6F2] px-3 py-1.5 border border-[#E6DDD5]"
                />
                <div className="sm:col-span-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => saveEdit(r.id)}
                    className="px-3 py-1 rounded-full bg-[#0D9488] text-white font-semibold"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1 rounded-full bg-[#FAF6F2]"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <b>
                    {r.day} — {r.group}
                  </b>
                  <p className="text-[11px] text-[#0D9488]">Area: {r.area}</p>
                  <p className="text-[11px] text-[#7A726D]">{r.members}</p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(r.id);
                      setEditForm({ group: r.group, area: r.area, members: r.members });
                    }}
                    className="px-3 py-1 rounded-full bg-[#FAF6F2] border border-[#E6DDD5] font-semibold"
                  >
                    Edit
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={addLog} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-3 gap-2">
        <h3 className="sm:col-span-3 font-bold text-sm">Log Patroli & Laporan Ronda Malam</h3>
        <input
          required
          placeholder="Regu"
          value={logForm.group}
          onChange={(e) => setLogForm({ ...logForm, group: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <select
          value={logForm.status}
          onChange={(e) => setLogForm({ ...logForm, status: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        >
          <option>Aman & Terkendali</option>
          <option>Perlu Perhatian</option>
          <option>Ada Kejadian</option>
        </select>
        <input
          required
          placeholder="Catatan patroli"
          value={logForm.note}
          onChange={(e) => setLogForm({ ...logForm, note: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <button className="sm:col-span-3 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold">
          Simpan Log Ronda
        </button>
      </form>

      <div className="space-y-2">
        {rondaLogs.map((l) => (
          <div key={l.id} className="rounded-2xl bg-white border border-[#E6DDD5] p-3 text-xs">
            <div className="flex justify-between">
              <b>
                {l.group} • {l.status}
              </b>
              <span className="text-[#7A726D]">{l.time}</span>
            </div>
            <p className="text-[#7A726D] mt-1">{l.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 8. ADUAN WARGA (FOTO BUKTI + STATUS + TANGGAPAN/KOMENTAR)
// ============================================================================
function AduanModule({ aduanList, setAduanList, isAdmin, notify }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Keamanan',
    desc: '',
    photo: ''
  });
  const [commentMap, setCommentMap] = useState({});

  const submitAduan = (e) => {
    e.preventDefault();
    setAduanList([
      {
        id: 'AD-' + Date.now().toString().slice(-4),
        ...form,
        status: 'Diterima',
        date: new Date().toISOString().slice(0, 10),
        comments: []
      },
      ...aduanList
    ]);
    setForm({ name: '', category: 'Keamanan', desc: '', photo: '' });
    notify('Aduan warga terkirim.');
  };

  const addComment = (aduanId) => {
    const text = (commentMap[aduanId] || '').trim();
    if (!text) return;
    setAduanList(
      aduanList.map((a) =>
        a.id === aduanId
          ? {
              ...a,
              comments: [
                ...(a.comments || []),
                {
                  id: 'cm-' + Date.now(),
                  author: isAdmin ? 'Admin RT' : 'Warga',
                  text,
                  time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                }
              ]
            }
          : a
      )
    );
    setCommentMap({ ...commentMap, [aduanId]: '' });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submitAduan} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-2 gap-2.5">
        <h2 className="sm:col-span-2 font-bold text-sm">Kirim Aduan Warga</h2>
        <input
          required
          placeholder="Nama Pelapor"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        >
          <option>Keamanan</option>
          <option>Kebersihan</option>
          <option>Infrastruktur</option>
          <option>Lampu Jalan</option>
          <option>Lainnya</option>
        </select>
        <input
          required
          placeholder="Deskripsi aduan"
          value={form.desc}
          onChange={(e) => setForm({ ...form, desc: e.target.value })}
          className="rounded-2xl bg-white px-3 py-2 text-xs"
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const url = await fileToDataUrl(e.target.files?.[0]);
            setForm({ ...form, photo: url });
          }}
          className="rounded-2xl bg-white px-3 py-1.5 text-xs"
        />
        <button className="sm:col-span-2 rounded-full bg-[#CFA07A] text-white py-2 text-xs font-semibold">
          Kirim Aduan
        </button>
      </form>

      <div className="space-y-3">
        {aduanList.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-2.5 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <b>{a.desc}</b>
                <p className="text-[11px] text-[#7A726D]">
                  {a.name} • {a.category} • {a.date}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {isAdmin ? (
                  <select
                    value={a.status}
                    onChange={(e) =>
                      setAduanList(
                        aduanList.map((x) => (x.id === a.id ? { ...x, status: e.target.value } : x))
                      )
                    }
                    className="rounded-full bg-[#FAF6F2] px-3 py-1 border border-[#E6DDD5] font-semibold"
                  >
                    <option>Diterima</option>
                    <option>Diproses</option>
                    <option>Selesai</option>
                  </select>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold">
                    {a.status}
                  </span>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setAduanList(aduanList.filter((x) => x.id !== a.id))}
                    className="text-rose-600 font-semibold"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            {a.photo && (
              <img src={a.photo} alt="Bukti aduan" className="w-full max-h-56 object-cover rounded-2xl" />
            )}

            <div className="space-y-1.5 pt-1">
              {(a.comments || []).map((c) => (
                <div key={c.id} className="rounded-xl bg-[#FAF6F2] px-3 py-2">
                  <b>{c.author}</b> <span className="text-[#7A726D]">({c.time})</span>: {c.text}
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  placeholder="Tulis tanggapan / komentar..."
                  value={commentMap[a.id] || ''}
                  onChange={(e) => setCommentMap({ ...commentMap, [a.id]: e.target.value })}
                  className="flex-1 rounded-full bg-[#FAF6F2] px-3 py-1.5 border border-[#E6DDD5]"
                />
                <button
                  type="button"
                  onClick={() => addComment(a.id)}
                  className="px-4 py-1.5 rounded-full bg-[#0D9488] text-white font-semibold"
                >
                  Balas
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 9. ASET RT (20+ JENIS + TAMBAH + EDIT + HAPUS + PINJAM + KONFIRMASI KEMBALI)
// ============================================================================
function AssetsModule({ assets, setAssets, assetLoans, setAssetLoans, isAdmin, notify }) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [assetForm, setAssetForm] = useState({
    name: '',
    category: 'Fasilitas Umum',
    qty: 1,
    condition: 'Baik',
    status: 'Tersedia',
    ownership: 'Milik RT 01'
  });
  const [loanForm, setLoanForm] = useState({
    assetId: assets[0]?.id || '',
    borrower: '',
    date: new Date().toISOString().slice(0, 10),
    purpose: ''
  });
  const [returnCondition, setReturnCondition] = useState({});

  const filtered = useMemo(
    () =>
      assets.filter(
        (a) =>
          String(a.name || '').toLowerCase().includes(search.toLowerCase()) ||
          String(a.category || '').toLowerCase().includes(search.toLowerCase())
      ),
    [assets, search]
  );

  const saveAsset = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const payload = {
      name: assetForm.name.trim(),
      category: assetForm.category,
      qty: Math.max(1, Number(assetForm.qty || 1)),
      condition: assetForm.condition,
      status: assetForm.status,
      ownership: assetForm.ownership.trim() || 'Milik RT 01'
    };
    if (editingId) {
      setAssets(assets.map((a) => (a.id === editingId ? { ...a, ...payload } : a)));
      setEditingId(null);
      notify('Aset diperbarui.');
    } else {
      const created = { id: 'as-' + Date.now(), ...payload };
      setAssets([created, ...assets]);
      if (!loanForm.assetId) setLoanForm((prev) => ({ ...prev, assetId: created.id }));
      notify('Aset baru ditambahkan.');
    }
    setAssetForm({
      name: '',
      category: 'Fasilitas Umum',
      qty: 1,
      condition: 'Baik',
      status: 'Tersedia',
      ownership: 'Milik RT 01'
    });
  };

  const submitLoan = (e) => {
    e.preventDefault();
    const asset = assets.find((a) => a.id === loanForm.assetId);
    if (!asset) return;
    setAssetLoans([
      {
        id: 'ln-' + Date.now(),
        assetId: asset.id,
        assetName: asset.name,
        borrower: loanForm.borrower.trim(),
        date: loanForm.date,
        purpose: loanForm.purpose.trim(),
        status: 'Menunggu'
      },
      ...assetLoans
    ]);
    setLoanForm({ ...loanForm, borrower: '', purpose: '' });
    notify('Pengajuan pinjaman aset dikirim.');
  };

  const approveLoan = (loan) => {
    if (!isAdmin) return;
    setAssetLoans(
      assetLoans.map((l) => (l.id === loan.id ? { ...l, status: 'Dipinjam' } : l))
    );
    setAssets(
      assets.map((a) => (a.id === loan.assetId ? { ...a, status: 'Sedang Dipinjam' } : a))
    );
    notify('Pinjaman aset disetujui.');
  };

  const confirmReturn = (loan) => {
    if (!isAdmin) return;
    const cond = returnCondition[loan.id] || 'Baik';
    setAssetLoans(
      assetLoans.map((l) =>
        l.id === loan.id ? { ...l, status: `Dikembalikan (${cond})` } : l
      )
    );
    setAssets(
      assets.map((a) =>
        a.id === loan.assetId ? { ...a, status: 'Tersedia', condition: cond } : a
      )
    );
    notify(`Pengembalian ${loan.assetName} dikonfirmasi.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="font-bold text-sm">Inventaris Aset RT ({assets.length} Jenis)</h2>
        <input
          placeholder="Cari nama/kategori aset..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-2xl bg-white px-3 py-1.5 text-xs border border-[#E6DDD5]"
        />
      </div>

      {isAdmin && (
        <form onSubmit={saveAsset} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-3 gap-2">
          <input
            required
            placeholder="Nama Aset Baru"
            value={assetForm.name}
            onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <select
            value={assetForm.category}
            onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          >
            <option>Fasilitas Umum</option>
            <option>Elektronik</option>
            <option>Penerangan</option>
            <option>Dapur Umum</option>
            <option>Kebersihan</option>
            <option>Keamanan</option>
          </select>
          <input
            type="number"
            min={1}
            required
            placeholder="Jumlah unit"
            value={assetForm.qty}
            onChange={(e) => setAssetForm({ ...assetForm, qty: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <select
            value={assetForm.condition}
            onChange={(e) => setAssetForm({ ...assetForm, condition: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          >
            <option>Baik</option>
            <option>Perlu Cek</option>
            <option>Rusak Ringan</option>
          </select>
          <input
            placeholder="Kepemilikan"
            value={assetForm.ownership}
            onChange={(e) => setAssetForm({ ...assetForm, ownership: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <div className="flex gap-1.5">
            <button
              type="submit"
              className="flex-1 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold"
            >
              {editingId ? 'Update Aset' : '+ Tambah Aset'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full bg-white px-3 py-2 text-xs font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-2.5">
        {filtered.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 text-xs flex justify-between items-start gap-2"
          >
            <div>
              <b>{a.name}</b>
              <p className="text-[11px] text-[#7A726D]">
                {a.category} • {a.qty} unit • Kondisi: {a.condition}
              </p>
              <span
                className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  a.status === 'Tersedia'
                    ? 'bg-[#E6F4F1] text-[#0D9488]'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {a.status}
              </span>
            </div>
            {isAdmin && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(a.id);
                    setAssetForm({
                      name: a.name,
                      category: a.category,
                      qty: a.qty,
                      condition: a.condition,
                      status: a.status,
                      ownership: a.ownership || 'Milik RT 01'
                    });
                  }}
                  className="p-1.5 rounded-xl bg-[#FAF6F2]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAssets(assets.filter((x) => x.id !== a.id))}
                  className="p-1.5 rounded-xl bg-rose-50 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Ajukan Pinjam */}
      <form onSubmit={submitLoan} className="rounded-3xl bg-white border border-[#E6DDD5] p-4 grid sm:grid-cols-4 gap-2">
        <h3 className="sm:col-span-4 font-bold text-sm">Ajukan Pinjam Aset RT</h3>
        <select
          value={loanForm.assetId}
          onChange={(e) => setLoanForm({ ...loanForm, assetId: e.target.value })}
          className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
        >
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Nama Peminjam"
          value={loanForm.borrower}
          onChange={(e) => setLoanForm({ ...loanForm, borrower: e.target.value })}
          className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
        />
        <input
          required
          placeholder="Keperluan"
          value={loanForm.purpose}
          onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })}
          className="rounded-2xl bg-[#FAF6F2] px-3 py-2 text-xs border border-[#E6DDD5]"
        />
        <button className="rounded-full bg-[#CFA07A] text-white py-2 text-xs font-semibold">
          Ajukan Pinjam
        </button>
      </form>

      {/* Daftar Pinjaman & Konfirmasi Pengembalian */}
      <div className="space-y-2">
        {assetLoans.map((l) => (
          <div
            key={l.id}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3 text-xs flex flex-wrap justify-between items-center gap-2"
          >
            <div>
              <b>{l.borrower}</b> pinjam <b>{l.assetName}</b> ({l.date}) — {l.status}
            </div>
            {isAdmin && l.status === 'Menunggu' && (
              <button
                type="button"
                onClick={() => approveLoan(l)}
                className="px-3 py-1 rounded-full bg-[#0D9488] text-white font-semibold"
              >
                Setujui Pinjam
              </button>
            )}
            {isAdmin && l.status === 'Dipinjam' && (
              <div className="flex items-center gap-1.5">
                <select
                  value={returnCondition[l.id] || 'Baik'}
                  onChange={(e) =>
                    setReturnCondition({ ...returnCondition, [l.id]: e.target.value })
                  }
                  className="rounded-full bg-[#FAF6F2] px-2.5 py-1 border border-[#E6DDD5]"
                >
                  <option>Baik</option>
                  <option>Perlu Cek</option>
                  <option>Rusak Ringan</option>
                </select>
                <button
                  type="button"
                  onClick={() => confirmReturn(l)}
                  className="px-3 py-1 rounded-full bg-[#0D9488] text-white font-semibold"
                >
                  Konfirmasi Kembali
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 10. GALERI 4 SISI (4 FOTO + LIKE + KOMENTAR + HAPUS)
// ============================================================================
function GalleryModule({ gallery, setGallery, isAdmin, notify }) {
  const [title, setTitle] = useState('');
  const [photos, setPhotos] = useState(['', '', '', '']);
  const [commentMap, setCommentMap] = useState({});

  const labels = ['Sisi 1 Depan', 'Sisi 2 Kanan', 'Sisi 3 Belakang', 'Sisi 4 Kiri'];

  const addAlbum = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setGallery([
      {
        id: 'gal-' + Date.now(),
        title: title.trim(),
        date: new Date().toISOString().slice(0, 10),
        photos,
        likes: 0,
        comments: []
      },
      ...gallery
    ]);
    setTitle('');
    setPhotos(['', '', '', '']);
    notify('Dokumentasi 4 sisi tersimpan.');
  };

  return (
    <div className="space-y-4">
      {isAdmin && (
        <form onSubmit={addAlbum} className="rounded-3xl bg-[#F7EFE8] p-4 space-y-2.5">
          <h2 className="font-bold text-sm">Tambah Dokumentasi Galeri 4 Sisi</h2>
          <input
            required
            placeholder="Judul kegiatan"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <div className="grid sm:grid-cols-2 gap-2">
            {labels.map((lbl, idx) => (
              <label key={lbl} className="rounded-2xl bg-white p-2.5 text-xs">
                <span className="font-semibold block mb-1">{lbl}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const url = await fileToDataUrl(e.target.files?.[0]);
                    setPhotos((prev) => prev.map((p, i) => (i === idx ? url : p)));
                  }}
                  className="text-[11px]"
                />
              </label>
            ))}
          </div>
          <button className="rounded-full bg-[#0D9488] text-white px-5 py-2 text-xs font-semibold">
            Simpan Album 4 Sisi
          </button>
        </form>
      )}

      {gallery.map((g) => (
        <div key={g.id} className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">{g.title}</h3>
              <p className="text-[11px] text-[#7A726D]">{g.date}</p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setGallery(gallery.filter((x) => x.id !== g.id))}
                className="text-xs text-rose-600 font-semibold"
              >
                Hapus
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(g.photos || []).map((p, i) => (
              <div key={i} className="rounded-2xl bg-[#FAF6F2] aspect-video overflow-hidden flex items-center justify-center text-[11px] text-[#7A726D]">
                {p ? <img src={p} alt={labels[i]} className="w-full h-full object-cover" /> : labels[i]}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() =>
                setGallery(
                  gallery.map((x) => (x.id === g.id ? { ...x, likes: (x.likes || 0) + 1 } : x))
                )
              }
              className="flex items-center gap-1 text-rose-600 font-semibold"
            >
              <Heart className="w-4 h-4" />
              {g.likes || 0} Suka
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            {(g.comments || []).map((c, idx) => (
              <div key={idx} className="rounded-xl bg-[#FAF6F2] px-3 py-1.5">
                {c}
              </div>
            ))}
            <div className="flex gap-2">
              <input
                placeholder="Komentar warga..."
                value={commentMap[g.id] || ''}
                onChange={(e) => setCommentMap({ ...commentMap, [g.id]: e.target.value })}
                className="flex-1 rounded-full bg-[#FAF6F2] px-3 py-1.5 border border-[#E6DDD5]"
              />
              <button
                type="button"
                onClick={() => {
                  const txt = (commentMap[g.id] || '').trim();
                  if (!txt) return;
                  setGallery(
                    gallery.map((x) =>
                      x.id === g.id ? { ...x, comments: [...(x.comments || []), txt] } : x
                    )
                  );
                  setCommentMap({ ...commentMap, [g.id]: '' });
                }}
                className="px-4 py-1.5 rounded-full bg-[#0D9488] text-white font-semibold"
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// 11. PENGURUS RT (FOTO PROFIL + TAMBAH + EDIT + HAPUS + WA)
// ============================================================================
function PengurusModule({ pengurus, setPengurus, isAdmin, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', role: '', wa: '', photo: '' });

  const savePengurus = (e) => {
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
        <form onSubmit={savePengurus} className="rounded-3xl bg-[#F7EFE8] p-4 grid sm:grid-cols-2 gap-2">
          <h2 className="sm:col-span-2 font-bold text-sm">
            {editingId ? 'Edit Pengurus RT' : 'Tambah Pengurus RT'}
          </h2>
          <input
            required
            placeholder="Nama Pengurus"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="Jabatan"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="No. WA (628...)"
            value={form.wa}
            onChange={(e) => setForm({ ...form, wa: e.target.value })}
            className="rounded-2xl bg-white px-3 py-2 text-xs"
          />
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const url = await fileToDataUrl(e.target.files?.[0]);
              setForm({ ...form, photo: url });
            }}
            className="rounded-2xl bg-white px-3 py-1.5 text-xs"
          />
          <div className="sm:col-span-2 flex gap-2">
            <button className="flex-1 rounded-full bg-[#0D9488] text-white py-2 text-xs font-semibold">
              {editingId ? 'Simpan Perubahan' : '+ Tambah Pengurus'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: '', role: '', wa: '', photo: '' });
                }}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      <div className="space-y-2">
        {pengurus.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl bg-white border border-[#E6DDD5] p-3.5 flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3">
              {p.photo ? (
                <img src={p.photo} alt={p.name} className="w-12 h-12 rounded-2xl object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-[#FAF6F2] flex items-center justify-center font-bold text-[#0D9488]">
                  {p.name?.[0] || 'P'}
                </div>
              )}
              <div>
                <b>{p.name}</b>
                <p className="text-[11px] text-[#7A726D]">{p.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/${waFmt(p.wa)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded-full bg-[#E6F4F1] text-[#0D9488] font-semibold"
              >
                WA
              </a>
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id);
                      setForm({ name: p.name, role: p.role, wa: p.wa, photo: p.photo || '' });
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#FAF6F2] border border-[#E6DDD5] font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPengurus(pengurus.filter((x) => x.id !== p.id))}
                    className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-semibold"
                  >
                    Hapus
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 12. PANIC BUTTON (GPS + KONTAK DARURAT WA + RIWAYAT LOG)
// ============================================================================
function PanicModule({ pengurus, panicLogs, setPanicLogs, notify }) {
  const [gpsLink, setGpsLink] = useState('');
  const [gpsStatus, setGpsStatus] = useState('Belum diambil');

  const fetchGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS tidak didukung perangkat');
      return;
    }
    setGpsStatus('Mengambil lokasi...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const link = `https://maps.google.com/?q=${latitude},${longitude}`;
        setGpsLink(link);
        setGpsStatus(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        notify('Lokasi GPS berhasil diambil.');
      },
      () => {
        setGpsStatus('Izin lokasi ditolak / gagal');
        notify('Gagal mengambil lokasi GPS.');
      }
    );
  };

  const contacts = [
    { name: 'Ketua RT 01 RW 02', wa: waFmt(pengurus[0]?.wa) || '6281200000001' },
    { name: 'Keamanan / Hansip RT', wa: '6281234567891' },
    { name: 'Polsek Kebonagung', wa: '6281234567892' },
    { name: 'Puskesmas Kebonagung', wa: '6281234567893' }
  ];

  const triggerWA = (c) => {
    const time = new Date().toLocaleString('id-ID');
    const locText = gpsLink || 'Lokasi belum diambil';
    setPanicLogs([
      { id: 'pn-' + Date.now(), target: c.name, location: locText, time },
      ...panicLogs
    ]);
    const msg = `🚨 DARURAT RT 01 RW 02 Desa Mijen!\nWaktu: ${time}\nLokasi: ${locText}`;
    window.open(`https://wa.me/${c.wa}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-rose-50 border border-rose-200 p-5 text-center space-y-3">
        <h2 className="font-bold text-rose-700 text-base">PANIC BUTTON DARURAT</h2>
        <p className="text-xs text-rose-600">Status GPS: {gpsStatus}</p>
        <button
          type="button"
          onClick={fetchGPS}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-rose-300 text-rose-700 text-xs font-semibold"
        >
          <MapPin className="w-4 h-4" />
          Ambil Lokasi GPS
        </button>

        <div className="grid sm:grid-cols-2 gap-2 pt-2">
          {contacts.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => triggerWA(c)}
              className="rounded-full bg-rose-600 text-white py-2.5 px-4 text-xs font-semibold"
            >
              Hubungi {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-[#E6DDD5] p-4 space-y-2">
        <h3 className="font-bold text-sm">Riwayat Log Panic Button</h3>
        {panicLogs.length === 0 ? (
          <p className="text-xs text-[#7A726D]">Belum ada log darurat.</p>
        ) : (
          panicLogs.map((l) => (
            <div key={l.id} className="rounded-2xl bg-[#FAF6F2] p-3 text-xs">
              <b>{l.target}</b> • <span className="text-[#7A726D]">{l.time}</span>
              <p className="text-[11px] text-[#0D9488] break-all">{l.location}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 13. KEBIJAKAN PRIVASI (/privasi)
// ============================================================================
function PrivasiModule() {
  return (
    <div className="rounded-3xl bg-white border border-[#E6DDD5] p-5 space-y-3 text-xs leading-relaxed">
      <h2 className="font-bold text-base">Kebijakan Privasi — MEGANTORO SMART</h2>
      <p>
        Aplikasi <b>MEGANTORO SMART</b> digunakan untuk keperluan administrasi, transparansi kas &
        jimpitan, layanan surat, ronda, dan tanggap darurat warga <b>RT 01 RW 02, Desa Mijen, Kec.
        Kebonagung, Kab. Demak</b>.
      </p>
      <p>
        <b>Penyimpanan Data:</b> Data disimpan secara lokal di browser (<code>localStorage</code>)
        dan dapat disinkronkan ke Google Sheets milik pengurus RT melalui Google Apps Script.
      </p>
      <p>
        <b>Lokasi Darurat (GPS):</b> Koordinat GPS hanya diambil saat warga menekan tombol{' '}
        <i>Ambil Lokasi GPS</i> pada Panic Button.
      </p>
      <p>
        <b>Hak Warga:</b> Warga dapat mengajukan koreksi data KK atau penghapusan informasi melalui
        Pengurus RT 01 RW 02.
      </p>
    </div>
  );
}
