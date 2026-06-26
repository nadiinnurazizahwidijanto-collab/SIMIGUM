import { ReactNode, useState, useEffect, useRef } from 'react';
import { LayoutDashboard, Package, ArrowDownCircle, ArrowUpCircle, History, FileText, Users, LogOut, Warehouse, ChevronDown, Menu, X, Scan, Bell, Calendar, User, Sun, Moon, Clock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}
interface ActivityNotif {
  id: number;
  pesan: string;
  waktu: string;
  isRead: boolean;
}
const PAGE_META: Record<string, {
  title: string;
  subtitle: string;
}> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Selamat datang kembali! Kelola inventaris dengan mudah.'
  },
  'data-barang': {
    title: 'Data Barang',
    subtitle: 'Kelola semua data barang inventaris gudang.'
  },
  'barang-masuk': {
    title: 'Barang Masuk',
    subtitle: 'Input data barang yang masuk ke gudang dan simpan transaksi.'
  },
  'barang-keluar': {
    title: 'Barang Keluar',
    subtitle: 'Input data barang yang keluar dari gudang dan simpan transaksi.'
  },
  riwayat: {
    title: 'Riwayat Transaksi',
    subtitle: 'Lihat seluruh riwayat transaksi barang masuk dan keluar.'
  },
  laporan: {
    title: 'Laporan',
    subtitle: 'Lihat dan ekspor laporan inventaris gudang.'
  },
  'kelola-user': {
    title: 'Kelola User',
    subtitle: 'Manajemen pengguna sistem inventaris gudang.'
  },
  'scan-barang': {
    title: 'Scan Barang',
    subtitle: 'Scan QR code atau barcode untuk cek dan update stok barang.'
  },
  'profil': {
    title: 'Profil',
    subtitle: 'Kelola informasi akun dan kata sandi Anda.'
  }
};
const getSafeToken = () => {
  let token = localStorage.getItem('token');
  if (!token) {
    const userStr = localStorage.getItem('inventaris_user');
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {}
    }
  }
  if (token) token = token.replace(/"/g, '');
  return token;
};
export default function Layout({
  children,
  currentPage,
  onNavigate
}: LayoutProps) {
  const {
    user,
    logout
  } = useAuth();
  const {
    theme,
    toggle
  } = useTheme();
  const [transaksiOpen, setTransaksiOpen] = useState(['barang-masuk', 'barang-keluar', 'riwayat'].includes(currentPage));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<ActivityNotif[]>([]);
  const [lastReadId, setLastReadId] = useState<number>(0);
  const [liveProfile, setLiveProfile] = useState({
    namaLengkap: '',
    fotoProfil: ''
  });
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  useEffect(() => {
    setLiveProfile({
      namaLengkap: '',
      fotoProfil: ''
    });
  }, [user?.username]);
  useEffect(() => {
    if (user?.username) {
      const stored = localStorage.getItem(`notif_read_${user.username}`);
      if (stored) setLastReadId(parseInt(stored));
    }
  }, [user?.username]);
  const isAdmin = user?.role?.toLowerCase() === 'admin';
  const meta = PAGE_META[currentPage] || {
    title: 'Inventaris Gudang',
    subtitle: ''
  };
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const fetchNotifikasi = async () => {
    try {
      const token = getSafeToken();
      if (!token) return;
      const timestamp = new Date().getTime();
      const response = await fetch(`http://localhost:8080/api/notifikasi/terbaru?t=${timestamp}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache'
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) setNotifications(data);
      }
    } catch (error) {
      console.error('Gagal mengambil notifikasi:', error);
    }
  };
  const fetchLiveProfile = async () => {
    try {
      const token = getSafeToken();
      if (!token) return;
      const response = await fetch('http://localhost:8080/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setLiveProfile({
          namaLengkap: data.namaLengkap || data.name || '',
          fotoProfil: data.fotoProfil || ''
        });
      }
    } catch (error) {
      console.error('Gagal mengambil data profil live:', error);
    }
  };
  useEffect(() => {
    fetchNotifikasi();
    fetchLiveProfile();
    const interval = setInterval(fetchNotifikasi, 10000);
    return () => clearInterval(interval);
  }, [currentPage]);
  const possibleNames = [(user?.name || '').toLowerCase(), (user?.namaLengkap || '').toLowerCase(), (user?.username || '').toLowerCase(), (liveProfile.namaLengkap || '').toLowerCase()].filter(Boolean);
  const displayNotifs = notifications.filter(n => {
    const pesan = n.pesan.toLowerCase();
    const isOwnActivity = possibleNames.some(name => name && pesan.includes(name));
    if (isOwnActivity) return false;
    const isUserAdmin = user?.role?.toLowerCase() === 'admin';
    const isAktivitasAdmin = pesan.includes('admin');
    const isAktivitasPetugas = pesan.includes('petugas');
    if (isUserAdmin) {
      if (isAktivitasAdmin && !isAktivitasPetugas) return false;
    } else {
      if (isAktivitasPetugas && !isAktivitasAdmin) return false;
    }
    return true;
  });
  const unreadCount = displayNotifs.filter(n => n.id > lastReadId).length;
  const markAsRead = () => {
    if (displayNotifs.length > 0) {
      const maxId = Math.max(...displayNotifs.map(n => n.id));
      localStorage.setItem(`notif_read_${user?.username}`, maxId.toString());
      setLastReadId(maxId);
    }
  };
  const deleteNotifikasi = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      const token = getSafeToken();
      if (!token) return;
      await fetch(`http://localhost:8080/api/notifikasi/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Gagal hapus notifikasi:', error);
    }
  };
  const getRoleLabel = (roleStr?: string) => {
    if (!roleStr) return '';
    const upper = roleStr.toUpperCase();
    if (upper === 'ADMIN') return 'Administrator';
    if (upper === 'PETUGAS_GUDANG') return 'Petugas Gudang';
    return roleStr.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  };
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const nav = (page: string) => {
    onNavigate(page);
    setMobileOpen(false);
  };
  const IconCircle = ({
    children,
    active
  }: {
    children: React.ReactNode;
    active: boolean;
  }) => <span className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border transition-all duration-200 ${active ? 'bg-white/25 border-white/50' : 'bg-white/60 border-white/80 shadow-sm'}`}>
      {children}
    </span>;
  const iconCls = (active: boolean) => `w-3.5 h-3.5 ${active ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`;
  const NavItem = ({
    page,
    icon,
    label
  }: {
    page: string;
    icon: React.ReactNode;
    label: string;
  }) => {
    const active = currentPage === page;
    return <button onClick={() => nav(page)} className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${active ? 'bg-[#0f3430] text-white shadow-md' : 'text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}`}>
        <IconCircle active={active}>{icon}</IconCircle>
        {label}
      </button>;
  };
  const SectionLabel = ({
    label
  }: {
    label: string;
  }) => <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 pt-3 pb-1">
      {label}
    </p>;
  const SidebarContent = () => <div className="flex flex-col h-full">
      
      <div className="px-4 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md flex-shrink-0 overflow-hidden dark:bg-slate-800">
          <img src="/logo.svg" alt="Logo" className="w-full h-full object-cover" onError={e => {
          e.currentTarget.style.display = 'none';
          e.currentTarget.parentElement?.classList.add('bg-[#0f3430]');
        }} />
          <Warehouse className="w-5 h-5 text-white absolute -z-10" />
        </div>
        <div>
          <p className="font-extrabold text-slate-800 dark:text-white text-lg leading-tight tracking-wide">SIMIGUM</p>
        </div>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto custom-scrollbar pb-2 pt-2">
        <SectionLabel label="Main Menu" />
        <div className="space-y-0.5">
          <NavItem page="dashboard" icon={<LayoutDashboard className={iconCls(currentPage === 'dashboard')} />} label="Dashboard" />
          <NavItem page="data-barang" icon={<Package className={iconCls(currentPage === 'data-barang')} />} label="Data Barang" />
          <NavItem page="scan-barang" icon={<Scan className={iconCls(currentPage === 'scan-barang')} />} label="Scan Barang" />
        </div>

        <SectionLabel label="Transaksi" />
        <button onClick={() => setTransaksiOpen(!transaksiOpen)} className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-[13px] font-medium text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all">
          <div className="flex items-center gap-2.5">
            <IconCircle active={false}><History className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" /></IconCircle>
            Semua Transaksi
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${transaksiOpen ? 'rotate-180' : ''}`} />
        </button>
        {transaksiOpen && <div className="ml-3 mt-1 space-y-0.5 border-l-2 border-white/40 dark:border-slate-700/50 pl-2">
            <NavItem page="barang-masuk" icon={<ArrowDownCircle className={iconCls(currentPage === 'barang-masuk')} />} label="Barang Masuk" />
            <NavItem page="barang-keluar" icon={<ArrowUpCircle className={iconCls(currentPage === 'barang-keluar')} />} label="Barang Keluar" />
            <NavItem page="riwayat" icon={<History className={iconCls(currentPage === 'riwayat')} />} label="Riwayat Transaksi" />
          </div>}

        {isAdmin && <>
            <SectionLabel label="Admin" />
            <div className="space-y-0.5">
              <NavItem page="laporan" icon={<FileText className={iconCls(currentPage === 'laporan')} />} label="Laporan" />
              <NavItem page="kelola-user" icon={<Users className={iconCls(currentPage === 'kelola-user')} />} label="Kelola User" />
            </div>
          </>}
      </nav>

      <div className="px-3 pb-3 pt-2">
        <button onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[13px] font-bold text-[#c0404f] dark:text-[#ff6b7b] hover:bg-white/40 dark:hover:bg-red-500/10 transition-all">
          <IconCircle active={false}><LogOut className="w-3.5 h-3.5 text-[#c0404f] dark:text-[#ff6b7b]" /></IconCircle>
          Logout
        </button>
      </div>
    </div>;
  return <div className="flex h-screen overflow-hidden bg-gradient-to-br from-white via-[#e8f8f4] to-[#cbece6] dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 transition-colors duration-200">
      
      {}
      <aside className={`hidden lg:flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out bg-white/40 dark:bg-slate-900/50 backdrop-blur-xl border-r border-white/50 dark:border-slate-800/50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] ${desktopOpen ? 'w-56 opacity-100' : 'w-0 opacity-0 overflow-hidden'}`}>
        <div className="w-56 h-full flex flex-col">
          <SidebarContent />
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="px-6 py-4 flex items-center justify-between flex-shrink-0">
          
          <div className="hidden lg:flex items-center gap-4">
            <button onClick={() => setDesktopOpen(!desktopOpen)} className="w-10 h-10 bg-white/50 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 rounded-xl flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-700/50 transition-colors">
              <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white">{meta.title}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
            </div>
          </div>
          
          <div className="lg:hidden w-8" />

          <div className="flex items-center gap-3 ml-auto" ref={dropdownRef}>
            <div className="hidden sm:flex items-center gap-2 bg-white/50 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200">
              <Calendar className="w-4 h-4 text-green-700 dark:text-green-500" />
              <span className="font-medium">{today}</span>
            </div>

            <button onClick={toggle} className="w-10 h-10 bg-white/50 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 rounded-xl flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-700/50 transition-colors">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {}
            <div className="relative">
              <button onClick={e => {
              e.stopPropagation();
              if (!notifOpen) {
                fetchNotifikasi();
                if (unreadCount > 0) markAsRead();
              }
              setNotifOpen(!notifOpen);
              if (profileOpen) setProfileOpen(false);
            }} className="w-10 h-10 bg-white/50 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 rounded-xl flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-700/50 transition-colors relative">
                <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold border-2 border-[#e8f8f4] dark:border-slate-900 shadow-md animate-pulse">
                    {unreadCount}
                  </span>}
              </button>

              {notifOpen && <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/30 flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-800 dark:text-white">Aktivitas Terbaru</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto custom-scrollbar">
                    {displayNotifs.length > 0 ? displayNotifs.map(notif => <div key={notif.id} className={`flex items-start justify-between px-4 py-3 border-b border-gray-50 dark:border-slate-700/50 transition-colors ${notif.id <= lastReadId ? 'bg-white dark:bg-slate-800' : 'bg-blue-50/50 dark:bg-blue-900/10'}`}>
                          <div className="pr-2">
                            <p className="text-[12px] font-medium text-gray-800 dark:text-gray-200 leading-tight">
                              {notif.pesan}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1.5 text-gray-400 dark:text-gray-500">
                              <Clock className="w-3 h-3" />
                              <span className="text-[10px] font-medium">{formatTime(notif.waktu)}</span>
                            </div>
                          </div>
                          
                          <button onClick={e => deleteNotifikasi(e, notif.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1 flex-shrink-0" title="Hapus notifikasi">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>) : <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400 flex flex-col items-center gap-2">
                        <Bell className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-1" />
                        Belum ada aktivitas baru.
                      </div>}
                  </div>
                </div>}
            </div>

            {}
            <div className="relative">
              <button onClick={e => {
              e.stopPropagation();
              setProfileOpen(!profileOpen);
              if (notifOpen) setNotifOpen(false);
            }} className="flex items-center gap-2 bg-white/50 dark:bg-slate-800/50 border border-white/70 dark:border-slate-700/50 rounded-xl px-3 py-2 hover:bg-white/70 dark:hover:bg-slate-700/50 transition-colors">
                <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 bg-green-100 dark:bg-slate-700 border border-white/50 dark:border-slate-600 shadow-sm">
                  {liveProfile.fotoProfil ? <img src={liveProfile.fotoProfil} alt="Profile" className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-green-700 dark:text-gray-300" />}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">
                    {liveProfile.namaLengkap || user?.name || user?.namaLengkap || 'Pengguna'}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                    {getRoleLabel(user?.role)}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform hidden sm:block ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-[#f0faf7] dark:bg-slate-700/50">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {liveProfile.namaLengkap || user?.name || user?.namaLengkap || 'Pengguna'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {getRoleLabel(user?.role)}
                    </p>
                  </div>
                  
                  <button onClick={() => {
                nav('profil');
                setProfileOpen(false);
              }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    Profil
                  </button>
                  <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                    <LogOut className="w-4 h-4 text-red-500 dark:text-red-400" />
                    Logout
                  </button>
                </div>}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-2 md:p-6 custom-scrollbar">
          {children}
        </main>
      </div>

      <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-40 w-10 h-10 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-sm flex items-center justify-center border border-white/50 dark:border-slate-700/50">
        <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
      </button>

      {mobileOpen && <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          {}
          <aside className="relative w-64 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-r border-white/50 dark:border-slate-800/50 h-full shadow-2xl flex flex-col">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/50 dark:hover:bg-slate-800/50 transition-colors">
              <X className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            </button>
            <SidebarContent />
          </aside>
        </div>}
    </div>;
}