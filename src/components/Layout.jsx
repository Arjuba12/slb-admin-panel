import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useAuth } from '../context/AuthContext'
import { Bell, Search } from 'lucide-react'

const titles = {
  '/': 'Dashboard',
  '/siswa': 'Manajemen Siswa',
  '/kelas': 'Manajemen Kelas',
  '/perkembangan': 'Perkembangan Siswa',
  '/absensi': 'Absensi',
  '/ppi': 'Program Pembelajaran Individual',
  '/laporan': 'Laporan',
  '/pengumuman': 'Pengumuman',
  '/pesan': 'Pesan',
  '/users': 'Manajemen Akun',
  '/kegiatan': 'Kalender Kegiatan',
  '/log': 'Log Aktivitas',
  '/pengaturan': 'Pengaturan Sistem',
}

export default function Layout() {
  const { pathname } = useLocation()
  const title = titles[pathname] || 'SLB Admin'

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
          </div>
          <div className="topbar-right">
            <div className="topbar-search">
              <Search size={14} style={{color:'var(--text3)'}}/>
              <input placeholder="Cari siswa, guru..." />
            </div>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
