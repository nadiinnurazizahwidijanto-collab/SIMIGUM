import { useState, useEffect } from 'react';
import { Download, TrendingUp, TrendingDown, Calendar, Printer, BarChart2, Search, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function useCountUp(target: number, duration = 1300, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const raf = requestAnimationFrame(function step(ts) {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setCount(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, duration, start]);
  return count;
}

function BarChart({
  data,
  animateIn
}: {
  data: any[];
  animateIn: boolean;
}) {
  const [hovIdx, setHovIdx] = useState<number | null>(null);
  const maxVal = Math.max(...(data || []).map(d => Math.max(d.masuk || 0, d.keluar || 0)), 1);
  if (!data || data.length === 0) {
    return <div className="h-24 flex items-center justify-center text-xs text-slate-400">Tidak ada data grafik</div>;
  }
  return <div className="w-full">
      <div className="flex gap-2 items-end" style={{
      height: 120
    }}>
        <div className="flex flex-col justify-between h-full pb-0 pr-1" style={{
        minWidth: 28
      }}>
          {[maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0].map((v, i) => <span key={i} className="text-[9px] text-slate-300 font-medium text-right block leading-none">{v}</span>)}
        </div>

        <div className="relative flex-1 flex items-end gap-0" style={{
        height: 110
      }}>
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none" style={{
          paddingBottom: 0
        }}>
            {[0, 1, 2, 3, 4].map(i => <div key={i} className={`w-full border-t ${i === 4 ? 'border-slate-200' : 'border-dashed border-slate-100'}`} />)}
          </div>

          <div className="relative z-10 flex items-end justify-around w-full h-full gap-1 px-1">
            {data.map((d, i) => {
            const masukPct = (d.masuk || 0) / maxVal * 100;
            const keluarPct = (d.keluar || 0) / maxVal * 100;
            const isHov = hovIdx === i;
            return <div key={i} className="flex flex-col items-center gap-0.5 flex-1 min-w-0" onMouseEnter={() => setHovIdx(i)} onMouseLeave={() => setHovIdx(null)} style={{
              cursor: 'pointer'
            }}>
                  {isHov && <div className="absolute bottom-full mb-2 z-20 bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 text-[10px] whitespace-nowrap pointer-events-none" style={{
                left: '50%',
                transform: 'translateX(-50%)'
              }}>
                      <p className="font-bold text-slate-700 mb-1">{d.tanggal}</p>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="w-2 h-2 rounded-sm inline-block" style={{
                    background: 'linear-gradient(135deg,#10b981,#6ee7b7)'
                  }} />
                        <span className="text-slate-500">Masuk</span>
                        <span className="font-bold text-emerald-600 ml-1">{(d.masuk || 0).toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-sm inline-block" style={{
                    background: 'linear-gradient(135deg,#f43f5e,#fda4af)'
                  }} />
                        <span className="text-slate-500">Keluar</span>
                        <span className="font-bold text-rose-500 ml-1">{(d.keluar || 0).toLocaleString('id-ID')}</span>
                      </div>
                    </div>}
                  <div className="flex items-end gap-px w-full justify-center" style={{
                height: 100
              }}>
                    <div className="relative flex-1 max-w-[18px] rounded-t-md overflow-hidden" style={{
                  height: animateIn ? `${masukPct}%` : '0%',
                  transition: 'height 0.7s cubic-bezier(0.34,1.2,0.64,1)',
                  background: isHov ? 'linear-gradient(180deg,#6ee7b7 0%,#10b981 100%)' : 'linear-gradient(180deg,#a7f3d0 0%,#34d399 100%)',
                  minHeight: masukPct > 0 ? 3 : 0,
                  boxShadow: isHov ? '0 -2px 8px 0 #10b98140' : 'none'
                }} />
                    <div className="relative flex-1 max-w-[18px] rounded-t-md overflow-hidden" style={{
                  height: animateIn ? `${keluarPct}%` : '0%',
                  transition: 'height 0.7s cubic-bezier(0.34,1.2,0.64,1) 0.07s',
                  background: isHov ? 'linear-gradient(180deg,#fda4af 0%,#f43f5e 100%)' : 'linear-gradient(180deg,#fecdd3 0%,#fb7185 100%)',
                  minHeight: keluarPct > 0 ? 3 : 0,
                  boxShadow: isHov ? '0 -2px 8px 0 #f43f5e40' : 'none'
                }} />
                  </div>
                  <span className={`text-[9px] font-medium mt-1 truncate max-w-full ${isHov ? 'text-slate-600 font-semibold' : 'text-slate-300'}`}>
                    {String(d.tanggal || '').split(' ')[0]}
                  </span>
                </div>;
          })}
          </div>
        </div>
      </div>
    </div>;
}

const katGradients = ['linear-gradient(90deg,#059669,#6ee7b7)', 'linear-gradient(90deg,#2563eb,#93c5fd)', 'linear-gradient(90deg,#7c3aed,#c4b5fd)', 'linear-gradient(90deg,#d97706,#fde68a)', 'linear-gradient(90deg,#f43f5e,#fda4af)'];

function CategoryBar({
  kat,
  animateIn,
  delay,
  colorIdx
}: {
  kat: any;
  animateIn: boolean;
  delay: number;
  colorIdx: number;
}) {
  return <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-slate-700">{kat.nama}</span>
        <span className="text-[11px] font-medium text-slate-400">{kat.jumlah} unit · {kat.persentase}%</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div className="h-2.5 rounded-full" style={{
        background: katGradients[colorIdx % katGradients.length],
        width: animateIn ? `${kat.persentase}%` : '0%',
        transition: animateIn ? `width 0.9s cubic-bezier(0.34,1.15,0.64,1) ${delay}s` : 'none',
        boxShadow: animateIn ? `0 1px 8px 0 ${['#05966940', '#2563eb40', '#7c3aed40', '#d9770640', '#f43f5e40'][colorIdx % 5]}` : 'none'
      }} />
      </div>
    </div>;
}

function StatCard({
  label,
  rawValue,
  unit,
  icon,
  iconBg,
  animateIn
}: any) {
  const isNum = typeof rawValue === 'number';
  const count = useCountUp(isNum ? rawValue : 0, 1300, animateIn);
  return <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-medium text-slate-500 mb-0.5">{label}</p>
        <p className="text-xl font-bold text-slate-800 tracking-tight leading-none">
          {isNum ? count.toLocaleString('id-ID') : rawValue}
        </p>
        <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wide mt-0.5">{unit}</p>
      </div>
    </div>;
}

function CurrencyCard({
  value,
  animateIn
}: {
  value: number;
  animateIn: boolean;
}) {
  const count = useCountUp(value, 1500, animateIn);
  return <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
        <BarChart2 className="w-5 h-5 text-amber-500" />
      </div>
      <div>
        <p className="text-[11px] font-medium text-slate-500 mb-0.5">Total Nilai Stok</p>
        <p className="text-xl font-bold text-slate-800 tracking-tight leading-none">
          Rp {count.toLocaleString('id-ID')}
        </p>
        <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wide mt-0.5">Rupiah</p>
      </div>
    </div>;
}

function formatTanggal(val: any): string {
  if (!val) return '-';
  if (typeof val === 'string' && !isNaN(Date.parse(val))) {
    const d = new Date(val);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  if (typeof val === 'string') return val;
  return String(val);
}

function getField(row: any, ...keys: string[]): any {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null && row[k] !== '') return row[k];
  }
  return null;
}

function extractString(val: any): string | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (typeof val === 'object') {
    const nameKeys = ['nama', 'name', 'namaSupplier', 'supplier', 'namaTujuan', 'namaKategori', 'supplierName', 'tujuanName', 'kategoriName', 'label', 'title'];
    for (const k of nameKeys) {
      if (val[k] && typeof val[k] === 'string') return val[k];
    }
    for (const k of Object.keys(val)) {
      if (typeof val[k] === 'string' && val[k].length > 0) return val[k];
    }
  }
  return null;
}

function resolveDynamicName(b: any, tab: 'masuk' | 'keluar' | 'stok'): string {
  const candidates: any[] = [];
  if (tab === 'masuk') {
    candidates.push(b.supplier, b.namaSupplier, b.Supplier, b.supplierName, b.supplier_name, b.nama_supplier, b.pihak, b.namaPihak, b.from, b.dari, b.namaFrom, b.supplierData, b.supplierInfo, b.barang?.supplier, b.transaksi?.supplier, b.detail?.supplier, b.item?.supplier, b.Supplier?.nama, b.supplier?.nama);
  } else if (tab === 'keluar') {
    candidates.push(b.tujuan, b.namaTujuan, b.Tujuan, b.destination, b.tujuan_name, b.nama_tujuan, b.pihak, b.namaPihak, b.to, b.ke, b.namaTo, b.tujuanData, b.tujuanInfo, b.barang?.tujuan, b.transaksi?.tujuan, b.detail?.tujuan, b.item?.tujuan, b.Tujuan?.nama, b.tujuan?.nama);
  } else {
    candidates.push(b.kategori, b.namaKategori, b.Kategori, b.category, b.kategori_name, b.nama_kategori, b.kategoriData, b.kategoriInfo, b.Kategori?.nama, b.kategori?.nama);
  }
  for (const c of candidates) {
    const s = extractString(c);
    if (s) return s;
  }
  const keyword = tab === 'masuk' ? 'suppli' : tab === 'keluar' ? 'tuju' : 'kateg';
  for (const k of Object.keys(b)) {
    if (k.toLowerCase().includes(keyword)) {
      const s = extractString(b[k]);
      if (s) return s;
    }
  }
  return '-';
}

export default function Laporan() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [jenisLaporan, setJenisLaporan] = useState('Semua Laporan');
  const [dariTanggal, setDariTanggal] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [sampaiTanggal, setSampaiTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<'masuk' | 'keluar' | 'stok'>('masuk');
  const [periodType, setPeriodType] = useState<'harian' | 'mingguan' | 'bulanan'>('mingguan');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jenisTransaksi, setJenisTransaksi] = useState('SEMUA');
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [triggerFetch, setTriggerFetch] = useState(0);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const fetch_ = async () => {
      setLoading(true);
      setAnimateIn(false);
      setError('');
      try {
        let token = localStorage.getItem('token');
        if (!token && user && (user as any).token) token = (user as any).token;
        if (!token) throw new Error('Token tidak ditemukan. Silakan login ulang.');
        const params = new URLSearchParams({
          search: searchQuery,
          jenis: jenisTransaksi,
          dari: dariTanggal,
          sampai: sampaiTanggal,
          periode: periodType
        });
        const res = await fetch(`http://localhost:8080/api/laporan?${params}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (!res.ok) throw new Error('Gagal mengambil data laporan dari server');
        const json = await res.json();
        setReportData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
        setTimeout(() => setAnimateIn(true), 80);
      }
    };
    fetch_();
  }, [triggerFetch, periodType]);

  useEffect(() => {
    const t = setTimeout(() => setAnimateIn(true), 180);
    return () => clearTimeout(t);
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    setTriggerFetch(p => p + 1);
  };

  const handleExport = async (format: 'pdf' | 'excel') => {
    try {
      let token = localStorage.getItem('token');
      if (!token && user && (user as any).token) token = (user as any).token;
      if (!token) return alert('Sesi berakhir, silakan login ulang.');
      const params = new URLSearchParams({
        search: searchQuery,
        jenis: jenisTransaksi,
        dari: dariTanggal,
        sampai: sampaiTanggal,
        periode: periodType
      });
      const res = await fetch(`http://localhost:8080/api/laporan/export/${format}?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error(`Gagal mengunduh laporan ${format.toUpperCase()}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Laporan_${dariTanggal}_${sampaiTanggal}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const fallback = {
    totalMasuk: 256,
    totalKeluar: 172,
    nilaiStok: 125450000,
    chartData: [{
      tanggal: '20 Mei',
      masuk: 40,
      keluar: 20
    }, {
      tanggal: '21 Mei',
      masuk: 55,
      keluar: 35
    }, {
      tanggal: '22 Mei',
      masuk: 30,
      keluar: 45
    }, {
      tanggal: '23 Mei',
      masuk: 70,
      keluar: 25
    }, {
      tanggal: '24 Mei',
      masuk: 61,
      keluar: 47
    }],
    kategoriBreakdown: [{
      nama: 'Elektronik',
      jumlah: 120,
      persentase: 35
    }, {
      nama: 'Bangunan',
      jumlah: 85,
      persentase: 25
    }, {
      nama: 'Plastik',
      jumlah: 60,
      persentase: 18
    }, {
      nama: 'Lainnya',
      jumlah: 74,
      persentase: 22
    }],
    detailMasuk: [{
      id: 1,
      kode: 'BM-2024-0056',
      supplier: 'PT Sumber Jaya Abadi',
      kategori: 'Elektronik',
      stok: 125,
      minStok: 20,
      satuan: 'pcs',
      harga: 150000,
      namaBarang: 'Kabel Ties',
      tanggal: '2024-05-24T14:40:00',
      oleh: 'Admin'
    }, {
      id: 2,
      kode: 'BM-2024-0055',
      supplier: 'CV Makmur Sejahtera',
      kategori: 'Bangunan',
      stok: 90,
      minStok: 15,
      satuan: 'pcs',
      harga: 138000,
      namaBarang: 'Semen 50kg',
      tanggal: '2024-05-24T11:25:00',
      oleh: 'Admin'
    }],
    detailKeluar: [{
      id: 6,
      kode: 'BK-2024-0051',
      tujuan: 'PT Global Parts',
      kategori: 'Lainnya',
      stok: 10,
      minStok: 20,
      satuan: 'pcs',
      harga: 170000,
      namaBarang: 'Bearing',
      tanggal: '2024-05-22T15:20:00',
      oleh: 'Petugas 2'
    }],
    detailStok: [{
      id: 9,
      kode: 'STK-2024-0048',
      nama: 'PT Nusantara Supplies',
      kategori: 'Elektronik',
      stok: 70,
      minStok: 25,
      satuan: 'pcs',
      harga: 114000,
      namaBarang: 'Lampu LED',
      tanggal: '2024-05-21T09:30:00',
      oleh: 'Petugas 1'
    }]
  };

  const data = reportData || fallback;

  const getTabData = () => {
    if (data.riwayatTransaksi) {
      if (activeTab === 'masuk') return data.riwayatTransaksi.filter((t: any) => t.jenisTransaksi === 'MASUK');
      if (activeTab === 'keluar') return data.riwayatTransaksi.filter((t: any) => t.jenisTransaksi === 'KELUAR');
    }
    if (activeTab === 'masuk') return data.detailMasuk || data.barangMasuk || data.masuk || data.detailStok || [];
    if (activeTab === 'keluar') return data.detailKeluar || data.barangKeluar || data.keluar || data.detailStok || [];
    return data.detailStok || data.stok || [];
  };

  const tabData = getTabData();
  const totalPages = Math.ceil((tabData.length || 0) / pageSize);
  const paginatedData = tabData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const tabHeaders = ['Laporan Barang Masuk', 'Laporan Barang Keluar', 'Laporan Stok'];
  const tabKeys: ('masuk' | 'keluar' | 'stok')[] = ['masuk', 'keluar', 'stok'];
  const getNameLabel = () => activeTab === 'masuk' ? 'Supplier' : activeTab === 'keluar' ? 'Tujuan' : 'Kategori';

  return <div className="w-full min-h-full font-sans">
      <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-5">

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm px-4 py-3">
          <form onSubmit={handleFilterSubmit}>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <select value={jenisLaporan} onChange={e => setJenisLaporan(e.target.value)} className="appearance-none pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-400 cursor-pointer">
                  <option>Semua Laporan</option>
                  <option>Barang Masuk</option>
                  <option>Barang Keluar</option>
                  <option>Laporan Stok</option>
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 hover:border-slate-300 transition-colors">
                <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input type="date" value={dariTanggal} onChange={e => setDariTanggal(e.target.value)} className="text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer" />
              </div>
              <div className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 hover:border-slate-300 transition-colors">
                <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input type="date" value={sampaiTanggal} onChange={e => setSampaiTanggal(e.target.value)} className="text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer" />
              </div>
              <button type="submit" className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors shadow-sm">
                <Search className="w-4 h-4" /> Tampilkan
              </button>
              <div className="flex-1" />
              {/* PERBAIKAN: Tombol untuk Export Excel */}
              <button type="button" onClick={() => handleExport('excel')} className="flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors">
                <Download className="w-4 h-4 text-slate-400" /> Export Excel
              </button>
              {/* PERBAIKAN: Tombol untuk Export PDF */}
              <button type="button" onClick={() => handleExport('pdf')} className="flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors">
                <Printer className="w-4 h-4 text-slate-400" /> Export PDF
              </button>
            </div>
          </form>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Ringkasan Periode</p>
                <p className="text-[11px] font-bold text-slate-700">{dariTanggal}</p>
                <p className="text-[11px] font-bold text-slate-700">{sampaiTanggal}</p>
              </div>
            </div>
            <div className="flex gap-1 pt-2 border-t border-slate-100">
              {(['harian', 'mingguan', 'bulanan'] as const).map(p => <button key={p} type="button" onClick={() => setPeriodType(p)} className={`flex-1 py-1 rounded-lg text-[9px] font-bold capitalize transition-all ${periodType === p ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                  {p}
                </button>)}
            </div>
          </div>
          <StatCard label="Total Barang Masuk" rawValue={data.totalMasuk} unit="transaksi" icon={<TrendingUp className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" animateIn={animateIn} />
          <StatCard label="Total Barang Keluar" rawValue={data.totalKeluar} unit="transaksi" icon={<TrendingDown className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" animateIn={animateIn} />
          <CurrencyCard value={data.nilaiStok} animateIn={animateIn} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Grafik Distribusi Transaksi</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Perbandingan barang masuk & keluar</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{
                  background: 'linear-gradient(135deg,#10b981,#6ee7b7)'
                }} />
                  <span className="text-[11px] font-medium text-slate-400">Masuk</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{
                  background: 'linear-gradient(135deg,#f43f5e,#fda4af)'
                }} />
                  <span className="text-[11px] font-medium text-slate-400">Keluar</span>
                </div>
              </div>
            </div>
            <BarChart data={data.chartData} animateIn={animateIn} />
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-800 mb-0.5">Proporsi Barang per Kategori</h3>
            <p className="text-[11px] text-slate-400 mb-5">Distribusi stok berdasarkan kategori</p>
            <div className="space-y-4">
              {(data.kategoriBreakdown || []).map((kat: any, i: number) => <CategoryBar key={kat.nama} kat={kat} animateIn={animateIn} delay={0.1 + i * 0.13} colorIdx={i} />)}
              {(!data.kategoriBreakdown || data.kategoriBreakdown.length === 0) && <div className="text-xs text-slate-400 text-center py-8">Data kategori tidak tersedia</div>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 pt-4">
            <div className="flex">
              {tabKeys.map((key, i) => <button key={key} type="button" onClick={() => {
              setActiveTab(key);
              setCurrentPage(1);
            }} className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px ${activeTab === key ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'}`}>
                  {tabHeaders[i]}
                </button>)}
            </div>
          </div>

          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              {activeTab === 'masuk' ? 'Laporan Barang Masuk' : activeTab === 'keluar' ? 'Laporan Barang Keluar' : 'Laporan Stok'}
            </h3>
            <span className="text-xs text-slate-400">
              Total Nilai Aset: <span className="text-emerald-600 font-bold">Rp {(data.nilaiStok || 0).toLocaleString('id-ID')}</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/30">
                  {['No', 'Tanggal', 'No. Transaksi', getNameLabel(), 'Nama Barang', 'Total Qty', 'Total Nilai', 'Status', 'Oleh'].map(h => <th key={h} className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                      <span className="text-xs">Memuat data laporan...</span>
                    </div>
                  </td></tr> : error ? <tr><td colSpan={9} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-rose-400">
                      <AlertTriangle className="w-6 h-6" />
                      <span className="text-xs font-medium">{error}</span>
                    </div>
                  </td></tr> : paginatedData.length === 0 ? <tr><td colSpan={9} className="py-14 text-center text-xs text-slate-400">
                    Tidak ada data untuk periode yang dipilih
                  </td></tr> : paginatedData.map((b: any, idx: number) => {
                const rowNo = (currentPage - 1) * pageSize + idx + 1;
                const kode = getField(b, 'kode', 'noTransaksi', 'no_transaksi', 'code', 'transactionCode') ?? '-';
                const tanggal = getField(b, 'tanggal', 'createdAt', 'created_at', 'tglTransaksi', 'date');
                const dynamicName = resolveDynamicName(b, activeTab);
                let namaBarang = getField(b, 'namaBarang', 'nama', 'barang');
                if (typeof namaBarang === 'object' && namaBarang !== null) {
                  namaBarang = namaBarang.namaBarang || namaBarang.nama || '-';
                }
                const stok = getField(b, 'stok', 'qty', 'quantity', 'jumlah', 'totalQty', 'total_qty') ?? 0;
                const minStok = getField(b, 'minStok', 'min_stok', 'minimumStok', 'minStock') ?? 0;
                const satuan = getField(b, 'satuan', 'unit') ?? 'pcs';
                const harga = getField(b, 'harga', 'price', 'hargaSatuan', 'unitPrice') ?? 0;
                const oleh = getField(b, 'oleh', 'createdBy', 'created_by', 'user', 'petugas', 'operator', 'updatedBy') ?? '-';
                const isLow = Number(stok) <= Number(minStok);
                const nilaiStok = Number(harga) * Number(stok);
                return <tr key={b.id || b.kode || idx} className="border-b border-slate-50 hover:bg-emerald-50/30 transition-colors">
                      <td className="py-3 px-4 text-xs text-slate-400">{rowNo}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">{tanggal ? formatTanggal(tanggal) : '-'}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-emerald-700 font-bold">{kode}</td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">{dynamicName}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 font-medium">{namaBarang || '-'}</td>
                      <td className="py-3 px-4 text-xs font-bold text-slate-700">{stok} {satuan}</td>
                      <td className="py-3 px-4 text-xs font-bold text-slate-700 whitespace-nowrap">Rp {nilaiStok.toLocaleString('id-ID')}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {isLow ? <span className="text-rose-500">Menipis</span> : <span className="text-emerald-600">Aman</span>}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">{oleh}</td>
                    </tr>;
              })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Menampilkan {tabData.length === 0 ? 0 : Math.min((currentPage - 1) * pageSize + 1, tabData.length)}–{Math.min(currentPage * pageSize, tabData.length)} dari {tabData.length} data
            </span>
            <div className="flex items-center gap-2">
              <select value={pageSize} onChange={e => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }} className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 bg-white focus:outline-none cursor-pointer">
                {[5, 10, 25, 50].map(s => <option key={s} value={s}>{s} / halaman</option>)}
              </select>
              <div className="flex items-center gap-1">
                {([{
                icon: <ChevronsLeft className="w-3.5 h-3.5" />,
                fn: () => setCurrentPage(1),
                dis: currentPage === 1
              }, {
                icon: <ChevronLeft className="w-3.5 h-3.5" />,
                fn: () => setCurrentPage(p => Math.max(1, p - 1)),
                dis: currentPage === 1
              }] as any[]).map((b, i) => <button key={i} type="button" onClick={b.fn} disabled={b.dis} className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    {b.icon}
                  </button>)}
                {Array.from({
                length: Math.min(5, totalPages)
              }, (_, i) => {
                const p = totalPages <= 5 ? i + 1 : currentPage <= 3 ? i + 1 : currentPage >= totalPages - 2 ? totalPages - 4 + i : currentPage - 2 + i;
                return <button key={p} type="button" onClick={() => setCurrentPage(p)} className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-semibold transition-colors ${currentPage === p ? 'bg-emerald-600 text-white shadow-sm' : 'border border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                      {p}
                    </button>;
              })}
                {([{
                icon: <ChevronRight className="w-3.5 h-3.5" />,
                fn: () => setCurrentPage(p => Math.min(totalPages, p + 1)),
                dis: currentPage === totalPages || totalPages === 0
              }, {
                icon: <ChevronsRight className="w-3.5 h-3.5" />,
                fn: () => setCurrentPage(totalPages),
                dis: currentPage === totalPages || totalPages === 0
              }] as any[]).map((b, i) => <button key={i} type="button" onClick={b.fn} disabled={b.dis} className="w-7 h-7 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    {b.icon}
                  </button>)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white; }
          form, button { display: none !important; }
          th, td { border-bottom: 1px solid #e2e8f0 !important; padding: 8px !important; font-size: 11px !important; }
        }
      `}</style>
    </div>;
}