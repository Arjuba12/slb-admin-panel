import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastContainer } from './components/ui'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Siswa from './pages/Siswa'
import Users from './pages/Users'
import Kelas from './pages/Kelas'
import { Pengumuman, Laporan, LogAktivitas, Pengaturan, Kegiatan } from './pages/misc'
import { Perkembangan, Absensi, PPI, AspekPPI } from './pages/academic'

function ProtectedRoute({ children, roles }) {
  const { user, logout } = useAuth()
  if (!user) return <Navigate to="/login" replace/>
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="login-page">
        <div className="login-box">
          <div className="login-logo">
            <div className="mark">S</div>
            <h2>Akses Admin Diperlukan</h2>
            <p>Panel web ini hanya untuk pengelolaan data oleh admin.</p>
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={logout}>
            Kembali ke Login
          </button>
        </div>
      </div>
    )
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginGuard/>}/>
          <Route path="/" element={<ProtectedRoute roles={['admin']}><Layout/></ProtectedRoute>}>
            <Route index element={<Dashboard/>}/>
            <Route path="siswa" element={<Siswa/>}/>
            <Route path="kelas" element={<Kelas/>}/>
            <Route path="perkembangan" element={<Perkembangan/>}/>
            <Route path="absensi" element={<Absensi/>}/>
            <Route path="ppi" element={<PPI/>}/>
            <Route path="aspek-ppi" element={<AspekPPI/>}/>
            <Route path="laporan" element={<Laporan/>}/>
            <Route path="pengumuman" element={<Pengumuman/>}/>
            <Route path="users" element={<Users/>}/>
            <Route path="kegiatan" element={<Kegiatan/>}/>
            <Route path="log" element={<LogAktivitas/>}/>
            <Route path="pengaturan" element={<Pengaturan/>}/>
          </Route>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
        <ToastContainer/>
      </BrowserRouter>
    </AuthProvider>
  )
}

function LoginGuard() {
  const { user, logout } = useAuth()
  if (user?.role === 'admin') return <Navigate to="/" replace/>
  if (user) logout()
  return <Login/>
}
