import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  BarChart2, CalendarCheck, FileText,
  Bell, Settings, LogOut, Shield, Activity, ClipboardList
} from 'lucide-react'

const navItems = [
  { section: 'Utama' },
  { to: '/', icon: <LayoutDashboard size={16}/>, label: 'Dashboard' },
  { to: '/siswa', icon: <GraduationCap size={16}/>, label: 'Siswa' },
  { to: '/kelas', icon: <BookOpen size={16}/>, label: 'Kelas' },

  { section: 'Akademik' },
  { to: '/perkembangan', icon: <BarChart2 size={16}/>, label: 'Perkembangan' },
  { to: '/absensi', icon: <CalendarCheck size={16}/>, label: 'Absensi' },
  { to: '/ppi', icon: <ClipboardList size={16}/>, label: 'PPI' },
  { to: '/aspek-ppi', icon: <Shield size={16}/>, label: 'Aspek PPI' },
  { to: '/laporan', icon: <FileText size={16}/>, label: 'Laporan' },

  { section: 'Komunikasi' },
  { to: '/pengumuman', icon: <Bell size={16}/>, label: 'Pengumuman' },

  { section: 'Administrasi' },
  { to: '/users', icon: <Users size={16}/>, label: 'Manajemen Akun' },
  { to: '/kegiatan', icon: <CalendarCheck size={16}/>, label: 'Kalender' },
  { to: '/log', icon: <Activity size={16}/>, label: 'Log Aktivitas' },
  { to: '/pengaturan', icon: <Settings size={16}/>, label: 'Pengaturan' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">S</div>
        <h1>SLB Admin</h1>
        <p>Generasi Emas</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, i) => {
          if (item.section) return <div key={i} className="nav-section">{item.section}</div>
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.icon}
              {item.label}
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{user?.nama?.slice(0, 2).toUpperCase()}</div>
          <div className="user-info">
            <div className="name">{user?.nama?.split(' ').slice(0, 2).join(' ')}</div>
            <div className="role">{user?.role}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={16}/>
          </button>
        </div>
      </div>
    </aside>
  )
}
