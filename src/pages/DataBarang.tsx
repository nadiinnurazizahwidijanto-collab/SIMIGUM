import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, Plus, Edit2, Trash2, Package, AlertTriangle, ChevronLeft, ChevronRight, Filter, X, Tags, ScanLine, Camera, Loader2, Truck, ChevronDown } from 'lucide-react';
import { Barang } from '../types';
import { useAuth } from '../context/AuthContext';
import BarcodeScanner from '../components/BarcodeScanner';
export default function DataBarang() {
  const {
    user
  } = useAuth();
  const isAdmin = String(user?.role).toUpperCase() === 'ADMIN';
  const getToken = () => {
    let token = localStorage.getItem('token');
    if (!token) {
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        token = storedUser.token;
      } catch (e) {}
    }
    if (!token && user && (user as any).token) {
      token = (user as any).token;
    }
    return token;
  };
  const [barangList, setBarangList] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('');
  const [page, setPage] = useState(1);
  const [perPage] = useState(8);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Barang | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showKategoriModal, setShowKategoriModal] = useState(false);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [customSuppliers, setCustomSuppliers] = useState<string[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  useEffect(() => {
    fetchDataBarang();
    fetchKategori();
    fetchSupplier();
  }, [user]);
  const fetchKategori = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const response = await fetch('http://localhost:8080/api/kategori', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        const namaKategori = data.map((k: any) => k.nama);
        setCustomCategories(namaKategori);
      }
    } catch (err) {
      console.error("Gagal mengambil data kategori", err);
    }
  };
  const fetchSupplier = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const response = await fetch('http://localhost:8080/api/supplier', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        const namaSupplier = data.map((s: any) => s.nama || s.namaSupplier);
        setCustomSuppliers(namaSupplier);
      }
    } catch (err) {
      console.error("Gagal mengambil data supplier", err);
    }
  };
  const fetchDataBarang = async () => {
    try {
      setLoading(true);
      const token = getToken();
      if (!token) throw new Error('Token tidak ditemukan, silakan login ulang.');
      const response = await fetch('http://localhost:8080/api/barang', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Gagal mengambil data barang dari server');
      const data = await response.json();
      const mappedData = data.map((item: any) => ({
        id: item.id,
        kode: item.kodeBarang,
        nama: item.namaBarang,
        kategori: typeof item.kategori === 'object' ? item.kategori?.nama : item.kategori || '',
        supplier: typeof item.supplier === 'object' ? item.supplier?.namaSupplier || item.supplier?.nama || '' : item.supplier || '',
        satuan: item.satuan,
        stok: item.stokSaatIni,
        minStok: item.minimumStok,
        harga: item.harga,
        deskripsi: item.deskripsi || ''
      }));
      setBarangList(mappedData);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async (id: string) => {
    try {
      const token = getToken();
      const response = await fetch(`http://localhost:8080/api/barang/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Gagal menghapus data barang');
      setBarangList(prev => prev.filter(b => b.id !== id));
      setDeleteId(null);
    } catch (err: any) {
      alert(err.message);
    }
  };
  const handleSaveKategori = async (newCat: string) => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:8080/api/kategori', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nama: newCat
        })
      });
      if (response.ok) {
        if (!customCategories.includes(newCat)) setCustomCategories(prev => [...prev, newCat]);
        setShowKategoriModal(false);
      }
    } catch (err: any) {
      console.error(err.message);
    }
  };
  const handleSaveSupplier = async (newSup: string) => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:8080/api/supplier', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nama: newSup
        })
      });
      if (response.ok) {
        if (!customSuppliers.includes(newSup)) setCustomSuppliers(prev => [...prev, newSup]);
        setShowSupplierModal(false);
      }
    } catch (err: any) {
      console.error(err.message);
    }
  };
  const allCategories = [...new Set([...barangList.map(b => b.kategori), ...customCategories])].filter(Boolean).sort();
  const allSuppliers = [...new Set([...barangList.map((b: any) => b.supplier), ...customSuppliers])].filter(Boolean).sort();
  const handleSaveBarang = async (formData: Partial<Barang> & {
    supplier?: string;
  }) => {
    try {
      const token = getToken();
      if (!token) throw new Error('Token tidak valid');
      if (isAdmin) {
        if (formData.kategori && !allCategories.some(c => c?.toLowerCase() === formData.kategori?.toLowerCase())) {
          await handleSaveKategori(formData.kategori);
        }
        if (formData.supplier && !allSuppliers.some(s => s?.toLowerCase() === formData.supplier?.toLowerCase())) {
          await handleSaveSupplier(formData.supplier);
        }
      }
      const finalKode = formData.kode || `BRG${String(barangList.length + 1).padStart(3, '0')}`;
      const payload = {
        kodeBarang: finalKode,
        namaBarang: formData.nama,
        kategori: formData.kategori,
        supplier: formData.supplier,
        satuan: formData.satuan,
        stokSaatIni: formData.stok,
        minimumStok: formData.minStok,
        harga: formData.harga,
        deskripsi: formData.deskripsi || 'Tidak ada deskripsi'
      };
      if (editItem) {
        const response = await fetch(`http://localhost:8080/api/barang/${editItem.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Gagal mengupdate barang');
        const updatedItem = await response.json();
        const mappedUpdated = {
          id: updatedItem.id,
          kode: updatedItem.kodeBarang,
          nama: updatedItem.namaBarang,
          kategori: typeof updatedItem.kategori === 'object' ? updatedItem.kategori?.nama : updatedItem.kategori,
          supplier: typeof updatedItem.supplier === 'object' ? updatedItem.supplier?.namaSupplier || updatedItem.supplier?.nama : updatedItem.supplier || '',
          satuan: updatedItem.satuan,
          stok: updatedItem.stokSaatIni,
          minStok: updatedItem.minimumStok,
          harga: updatedItem.harga
        };
        setBarangList(prev => prev.map(b => b.id === editItem.id ? mappedUpdated : b));
      } else {
        const response = await fetch('http://localhost:8080/api/barang', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Gagal menambahkan barang baru');
        const newItem = await response.json();
        const mappedNew = {
          id: newItem.id,
          kode: newItem.kodeBarang,
          nama: newItem.namaBarang,
          kategori: typeof newItem.kategori === 'object' ? newItem.kategori?.nama : newItem.kategori,
          supplier: typeof newItem.supplier === 'object' ? newItem.supplier?.namaSupplier || newItem.supplier?.nama : newItem.supplier || '',
          satuan: newItem.satuan,
          stok: newItem.stokSaatIni,
          minStok: newItem.minimumStok,
          harga: newItem.harga
        };
        setBarangList(prev => [mappedNew, ...prev]);
      }
      setShowModal(false);
    } catch (err: any) {
      alert(err.message);
    }
  };
  const filtered = barangList.filter(b => {
    const q = search.toLowerCase();
    return (b.nama?.toLowerCase().includes(q) || b.kode?.toLowerCase().includes(q)) && (!filterKategori || b.kategori === filterKategori);
  });
  const totalPage = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const inputCls = "w-full px-2.5 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors";
  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 text-green-600 animate-spin" /></div>;
  }
  if (errorMsg) {
    return <div className="text-center text-red-500 py-8 bg-red-50 dark:bg-red-900/20 rounded-xl">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
        <p className="font-semibold text-sm">{errorMsg}</p>
        <button onClick={fetchDataBarang} className="mt-2 text-xs text-green-700 underline">Coba Lagi</button>
      </div>;
  }
  return <div className="space-y-3 relative">
      <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto flex-1">
          <div className="relative flex-1 sm:max-w-xs flex gap-1.5">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input type="text" placeholder="Cari atau scan kode..." value={search} onChange={e => {
              setSearch(e.target.value);
              setPage(1);
            }} className={`${inputCls} pl-8`} />
            </div>
            <button onClick={() => setShowScanner(true)} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-2 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/30 text-green-600 transition-colors" title="Scan Barcode Barang">
              <ScanLine className="w-4 h-4" />
            </button>
          </div>
          <div className="relative w-full sm:w-auto sm:min-w-[150px]">
            <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <select value={filterKategori} onChange={e => {
            setFilterKategori(e.target.value);
            setPage(1);
          }} className={`${inputCls} pl-8 pr-6 appearance-none cursor-pointer`}>
              <option value="">Semua Kategori</option>
              {allCategories.map(k => <option key={k as string} value={k as string}>{k as string}</option>)}
            </select>
          </div>
        </div>

        {isAdmin && <div className="flex items-center gap-1.5 w-full lg:w-auto justify-end flex-wrap sm:flex-nowrap">
            <button onClick={() => setShowKategoriModal(true)} className="relative z-10 flex items-center gap-1.5 bg-[#0f4d2f] hover:bg-[#1f6744]   text-white px-3 py-2 rounded-lg text-xs font-medium transition-all shadow-sm hover:shadow">
              <Tags className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Kategori</span>
            </button>
            <button onClick={() => setShowSupplierModal(true)} className="relative z-10 flex items-center gap-1.5  bg-[#0f4d2f] hover:bg-[#1f6744] text-white px-3 py-2 rounded-lg text-xs font-medium transition-all shadow-sm hover:shadow">
              <Truck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Supplier</span>
            </button>
            <button onClick={() => {
          setEditItem(null);
          setShowModal(true);
        }} className="relative z-10 flex items-center gap-1.5 bg-[#0f4d2f] hover:bg-[#1f6744] text-white px-3 py-2 rounded-lg text-xs font-medium transition-all shadow-sm hover:shadow">
              <Plus className="w-3.5 h-3.5" />
              Tambah Barang
            </button>
          </div>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[{
        label: 'Total Barang',
        val: barangList.length,
        color: 'text-green-800 dark:text-green-400'
      }, {
        label: 'Stok Normal',
        val: barangList.filter(b => b.stok > b.minStok).length,
        color: 'text-blue-600 dark:text-blue-400'
      }, {
        label: 'Stok Menipis/Habis',
        val: barangList.filter(b => b.stok <= b.minStok).length,
        color: 'text-red-500 dark:text-red-400'
      }].map(s => <div key={s.label} className="bg-white dark:bg-gray-900 rounded-lg p-2.5 border border-gray-100 dark:border-gray-800 shadow-sm text-center transition-colors">
            <p className={`text-lg font-bold ${s.color}`}>{s.val}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 font-medium uppercase tracking-wider">{s.label}</p>
          </div>)}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden transition-colors relative z-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-700">
              <tr>
                {}
                {['Kode', 'Nama Barang', 'Kategori', 'Supplier', 'Satuan', 'Stok', 'Min. Stok', 'Harga', 'Status', ...(isAdmin ? ['Aksi'] : [])].map(h => <th key={h} className={`py-2 px-2.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${h === 'Aksi' ? 'text-center' : ''}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {paged.length > 0 ? paged.map(b => {
              const isHabis = b.stok === 0;
              const isMenipis = !isHabis && b.stok <= b.minStok;
              return <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                    <td className="py-1.5 px-2.5 font-mono text-[10px] text-gray-500 dark:text-gray-400">{b.kode}</td>
                    
                    {}
                    <td className="py-1.5 px-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-green-50 dark:bg-green-900/20 rounded-md flex items-center justify-center flex-shrink-0 border border-green-100 dark:border-green-800/30">
                          <Package className="w-3 h-3 text-green-700 dark:text-green-400" />
                        </div>
                        <span className="font-semibold text-xs text-gray-900 dark:text-white truncate max-w-[150px]">{b.nama}</span>
                      </div>
                    </td>

                    {}
                    <td className="py-1.5 px-2.5">
                      <span className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 text-[9px] px-1.5 py-0.5 rounded font-medium">
                        {b.kategori}
                      </span>
                    </td>

                    {}
                    <td className="py-1.5 px-2.5 text-[11px] text-gray-600 dark:text-gray-400 font-medium truncate max-w-[120px]" title={b.supplier}>
                      {b.supplier || '-'}
                    </td>

                    <td className="py-1.5 px-2.5 text-gray-600 dark:text-gray-400 font-medium text-[11px]">{b.satuan}</td>
                    
                    <td className="py-1.5 px-2.5">
                      <span className={`font-bold text-xs ${isHabis ? 'text-red-600 dark:text-red-400' : isMenipis ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-900 dark:text-white'}`}>
                        {b.stok}
                      </span>
                    </td>
                    
                    <td className="py-1.5 px-2.5 text-gray-500 dark:text-gray-500 font-medium text-[11px]">{b.minStok}</td>

                    {}
                    <td className="py-1.5 px-2.5 text-[11px] text-gray-600 dark:text-gray-400 font-medium">
                      Rp {b.harga?.toLocaleString('id-ID') || 0}
                    </td>

                    <td className="py-1.5 px-2.5">
                      {isHabis ? <span className="inline-flex items-center gap-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-red-100 dark:border-red-900/30"><AlertTriangle className="w-2.5 h-2.5" />Habis</span> : isMenipis ? <span className="inline-flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-yellow-100 dark:border-yellow-900/30"><AlertTriangle className="w-2.5 h-2.5" />Menipis</span> : <span className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-green-100 dark:border-green-900/30">Normal</span>}
                    </td>

                    {isAdmin && <td className="py-1.5 px-2.5 text-center">
                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => {
                      setEditItem(b);
                      setShowModal(true);
                    }} className="w-6 h-6 flex items-center justify-center rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors" title="Edit Data"><Edit2 className="w-3 h-3" /></button>
                          <button onClick={() => setDeleteId(b.id)} className="w-6 h-6 flex items-center justify-center rounded text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors" title="Hapus Data"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </td>}
                  </tr>;
            }) : <tr><td colSpan={isAdmin ? 10 : 9} className="py-6 text-center text-[11px] text-gray-500 dark:text-gray-400">Tidak ada data barang yang ditemukan.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between px-3 py-2 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 gap-2">
          <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
            Menampilkan <span className="font-bold text-gray-900 dark:text-white">{filtered.length > 0 ? Math.min((page - 1) * perPage + 1, filtered.length) : 0}</span> – <span className="font-bold text-gray-900 dark:text-white">{Math.min(page * perPage, filtered.length)}</span> dari <span className="font-bold text-gray-900 dark:text-white">{filtered.length}</span> data
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="w-6 h-6 flex items-center justify-center rounded border border-gray-200 dark:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"><ChevronLeft className="w-3 h-3 text-gray-600 dark:text-gray-400" /></button>
            {Array.from({
            length: Math.min(totalPage, 5)
          }, (_, i) => i + 1).map(p => <button key={p} onClick={() => setPage(p)} className={`w-6 h-6 flex items-center justify-center rounded text-[10px] font-bold transition-colors ${page === p ? 'bg-green-800 text-white shadow-sm' : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>{p}</button>)}
            <button onClick={() => setPage(p => Math.min(totalPage, p + 1))} disabled={page === totalPage || totalPage === 0} className="w-6 h-6 flex items-center justify-center rounded border border-gray-200 dark:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"><ChevronRight className="w-3 h-3 text-gray-600 dark:text-gray-400" /></button>
          </div>
        </div>
      </div>

      {showScanner && <BarcodeScanner onScan={kode => {
      setSearch(kode);
      setPage(1);
      setShowScanner(false);
    }} onClose={() => setShowScanner(false)} />}

      {showModal && <BarangModal item={editItem} categories={allCategories as string[]} suppliers={allSuppliers as string[]} isAdmin={isAdmin} onClose={() => setShowModal(false)} onSave={handleSaveBarang} />}

      {showKategoriModal && isAdmin && <KategoriModal onClose={() => setShowKategoriModal(false)} onSave={handleSaveKategori} />}
      {showSupplierModal && isAdmin && <SupplierModal onClose={() => setShowSupplierModal(false)} onSave={handleSaveSupplier} />}

      {deleteId && isAdmin && createPortal(<div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 999999
    }} className="flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 max-w-xs w-full shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-3"><Trash2 className="w-5 h-5 text-red-600 dark:text-red-500" /></div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white text-center mb-1.5">Hapus Barang?</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-4">Tindakan ini tidak dapat dibatalkan. Data akan dihapus dari sistem.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Batal</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm">Ya, Hapus</button>
            </div>
          </div>
        </div>, document.body)}
    </div>;
}
function BarangModal({
  item,
  categories,
  suppliers,
  isAdmin,
  onClose,
  onSave
}: {
  item: Barang | any;
  categories: string[];
  suppliers: string[];
  isAdmin: boolean;
  onClose: () => void;
  onSave: (data: Partial<Barang> & {
    supplier?: string;
  }) => void;
}) {
  const [form, setForm] = useState({
    kode: item?.kode || '',
    nama: item?.nama || '',
    kategori: item?.kategori || '',
    supplier: item?.supplier || '',
    satuan: item?.satuan || '',
    stok: item?.stok ?? '',
    minStok: item?.minStok ?? '',
    harga: item?.harga ?? ''
  });
  const [scanMode, setScanMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const [showSupDropdown, setShowSupDropdown] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const supRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (catRef.current && !catRef.current.contains(event.target as Node)) setShowCatDropdown(false);
      if (supRef.current && !supRef.current.contains(event.target as Node)) setShowSupDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const handleSubmit = async () => {
    setIsSaving(true);
    await onSave({
      ...form,
      stok: Number(form.stok) || 0,
      minStok: Number(form.minStok) || 0,
      harga: Number(form.harga) || 0
    });
    setIsSaving(false);
  };
  const inputCls = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 bg-gray-50 focus:bg-white dark:bg-gray-800/50 dark:focus:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all";
  const labelCls = "block text-[10px] font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wide";
  return createPortal(<>
      <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 999999
    }} className="flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Package className="w-4 h-4 text-green-700" />
              {item ? 'Edit Data Barang' : 'Tambah Barang'}
            </h3>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
          </div>
          
          <div className="p-4 space-y-3 max-h-[65vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-1">
              <label className={labelCls}>Kode Barcode</label>
              <div className="flex gap-1.5">
                <input value={form.kode} onChange={e => setForm({
                ...form,
                kode: e.target.value
              })} className={inputCls} placeholder="Scan atau ketik kode" />
                <button onClick={() => setScanMode(true)} className="px-3 bg-[#0f4d2f]  text-green-300 hover:bg-[#1f6744] dark:bg-green-900/30 dark:text-green-400 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors border border-green-200 dark:border-green-800/50" title="Scan dari Kamera"><Camera className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="space-y-1">
              <label className={labelCls}>Nama Barang</label>
              <input value={form.nama} onChange={e => setForm({
              ...form,
              nama: e.target.value
            })} className={inputCls} placeholder="Contoh: Qtela Singkong 100gr" />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className={labelCls}>Kategori</label>
                {isAdmin ? <div className="relative" ref={catRef}>
                    <input value={form.kategori} onChange={e => {
                  setForm({
                    ...form,
                    kategori: e.target.value
                  });
                  setShowCatDropdown(true);
                }} onFocus={() => setShowCatDropdown(true)} className={inputCls} placeholder="Pilih/Ketik..." />
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    {showCatDropdown && <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-40 overflow-y-auto custom-scrollbar">
                        {categories.filter(c => c.toLowerCase().includes(form.kategori.toLowerCase())).map(c => <div key={c} className="px-3 py-2 text-xs cursor-pointer hover:bg-green-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300" onClick={() => {
                    setForm({
                      ...form,
                      kategori: c
                    });
                    setShowCatDropdown(false);
                  }}>{c}</div>)}
                        {form.kategori && !categories.some(c => c.toLowerCase() === form.kategori.toLowerCase()) && <div className="px-3 py-2 text-[11px] cursor-pointer text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 font-bold" onClick={() => setShowCatDropdown(false)}>+ Simpan Kategori Baru</div>}
                      </div>}
                  </div> : <div className="relative">
                    <select value={form.kategori} onChange={e => setForm({
                  ...form,
                  kategori: e.target.value
                })} className={`${inputCls} appearance-none cursor-pointer pr-8`}>
                      <option value="" disabled>Pilih Kategori</option>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>}
              </div>

              <div className="space-y-1">
                <label className={labelCls}>Satuan</label>
                <input value={form.satuan} onChange={e => setForm({
                ...form,
                satuan: e.target.value
              })} className={inputCls} placeholder="Pcs, Dus..." />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className={labelCls}>Stok Awal</label>
                <input type="number" value={form.stok} onChange={e => setForm({
                ...form,
                stok: e.target.value === '' ? '' : Number(e.target.value)
              })} className={inputCls} min={0} placeholder="0" />
              </div>
              <div className="space-y-1">
                <label className={labelCls}>Batas Minimum</label>
                <input type="number" value={form.minStok} onChange={e => setForm({
                ...form,
                minStok: e.target.value === '' ? '' : Number(e.target.value)
              })} className={inputCls} min={0} placeholder="0" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className={labelCls}>Supplier {!isAdmin && <span className="text-red-500 lowercase">(Terkunci)</span>}</label>
                {isAdmin ? <div className="relative" ref={supRef}>
                    <input value={form.supplier} onChange={e => {
                  setForm({
                    ...form,
                    supplier: e.target.value
                  });
                  setShowSupDropdown(true);
                }} onFocus={() => setShowSupDropdown(true)} className={inputCls} placeholder="Pilih/Ketik..." />
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    {showSupDropdown && <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-40 overflow-y-auto custom-scrollbar">
                        {suppliers.filter(s => s.toLowerCase().includes(form.supplier.toLowerCase())).map(s => <div key={s} className="px-3 py-2 text-xs cursor-pointer hover:bg-green-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300" onClick={() => {
                    setForm({
                      ...form,
                      supplier: s
                    });
                    setShowSupDropdown(false);
                  }}>{s}</div>)}
                        {form.supplier && !suppliers.some(s => s.toLowerCase() === form.supplier.toLowerCase()) && <div className="px-3 py-2 text-[11px] cursor-pointer text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 font-bold" onClick={() => setShowSupDropdown(false)}>+ Simpan Supplier Baru</div>}
                      </div>}
                  </div> : <div className="relative">
                    <select value={form.supplier} onChange={e => setForm({
                  ...form,
                  supplier: e.target.value
                })} className={`${inputCls} appearance-none cursor-pointer pr-8`}>
                      <option value="" disabled>Pilih Supplier</option>
                      {suppliers.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>}
              </div>

              <div className="space-y-1">
                <label className={labelCls}>Harga Satuan (Rp)</label>
                <input type="number" value={form.harga} onChange={e => setForm({
                ...form,
                harga: e.target.value === '' ? '' : Number(e.target.value)
              })} className={inputCls} min={0} placeholder="0" />
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
            <button onClick={onClose} disabled={isSaving} className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Batal</button>
            <button onClick={handleSubmit} disabled={!form.nama || !form.kategori || isSaving} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#0f4d2f] hover:bg-[#1f6744] disabled:bg-green- disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition-all shadow-sm">
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {item ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </div>
      </div>
      {scanMode && <BarcodeScanner onScan={kode => {
      setForm({
        ...form,
        kode
      });
      setScanMode(false);
    }} onClose={() => setScanMode(false)} />}
    </>, document.body);
}
function KategoriModal({
  onClose,
  onSave
}: {
  onClose: () => void;
  onSave: (cat: string) => Promise<void> | void;
}) {
  const [newKategori, setNewKategori] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const handleSubmit = async () => {
    setIsSaving(true);
    await onSave(newKategori.trim());
    setIsSaving(false);
  };
  return createPortal(<div style={{
    position: 'fixed',
    inset: 0,
    zIndex: 999999
  }} className="flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-xs shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-5 text-center space-y-3">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto"><Tags className="w-5 h-5 text-green-700 dark:text-green-400" /></div>
          <div><h3 className="text-base font-bold text-gray-900 dark:text-white">Kategori Baru</h3><p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tambahkan kategori barang baru.</p></div>
          <input type="text" autoFocus value={newKategori} onChange={e => setNewKategori(e.target.value)} className="w-full px-3 py-2 text-center border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 bg-gray-50 focus:bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white transition-all font-medium" placeholder="Contoh: Elektronik" />
        </div>
        <div className="flex gap-2 p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
          <button onClick={onClose} disabled={isSaving} className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Batal</button>
          <button onClick={handleSubmit} disabled={!newKategori.trim() || isSaving} className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-[#0f4d2f] hover:bg-[#1f6744] disabled:bg-slate-200 text-white rounded-lg text-xs font-bold transition-all shadow-sm">
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </div>
    </div>, document.body);
}
function SupplierModal({
  onClose,
  onSave
}: {
  onClose: () => void;
  onSave: (sup: string) => Promise<void> | void;
}) {
  const [newSupplier, setNewSupplier] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const handleSubmit = async () => {
    setIsSaving(true);
    await onSave(newSupplier.trim());
    setIsSaving(false);
  };
  return createPortal(<div style={{
    position: 'fixed',
    inset: 0,
    zIndex: 999999
  }} className="flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-xs shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-5 text-center space-y-3">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto"><Truck className="w-5 h-5 text-green-700 dark:text-green-400" /></div>
          <div><h3 className="text-base font-bold text-gray-900 dark:text-white">Supplier Baru</h3><p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tambahkan data supplier baru.</p></div>
          <input type="text" autoFocus value={newSupplier} onChange={e => setNewSupplier(e.target.value)} className="w-full px-3 py-2 text-center border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500 bg-gray-50 focus:bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white transition-all font-medium" placeholder="Contoh: PT Sumber Rejeki" />
        </div>
        <div className="flex gap-2 p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20">
          <button onClick={onClose} disabled={isSaving} className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Batal</button>
          <button onClick={handleSubmit} disabled={!newSupplier.trim() || isSaving} className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-[#0f4d2f] hover:bg-[#1f6744] disabled:bg-slate-200 text-white rounded-lg text-xs font-bold transition-all shadow-sm">
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </div>
    </div>, document.body);
}