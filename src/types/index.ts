export type Role = 'admin' | 'petugas';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, role: Role) => boolean;
  logout: () => void;
}

export interface Barang {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  satuan: string;
  stok: number;
  minStok: number;
  harga?: number;
  deskripsi?: string;
  createdAt: string;
}

export interface Transaksi {
  id: string;
  noTransaksi: string;
  tanggal: string;
  jenis: 'masuk' | 'keluar';
  barangId: string;
  kodeBarang: string;
  namaBarang: string;
  jumlah: number;
  stokSebelum: number;
  stokSesudah: number;
  keterangan?: string;
  petugas: string;
}

export interface UserData {
  id: string;
  username: string;
  name: string;
  role: Role;
  email: string;
  status: 'aktif' | 'nonaktif';
  createdAt: string;
}
