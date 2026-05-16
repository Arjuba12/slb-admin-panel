import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui'
import { Eye, EyeOff, LogIn } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      if (user.role !== 'admin') {
        logout()
        toast.error('Panel web hanya untuk akun admin')
        return
      }
      toast.success(`Selamat datang, ${user.nama}!`)
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  const fill = (email, pass) => setForm({ email, password: pass })

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">
          <div className="mark">S</div>
          <h2>SLB Admin Panel</h2>
          <p>Sistem Monitoring Siswa<br/>SLB Generasi Emas</p>
        </div>

        <form onSubmit={handle}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="admin@slb.sch.id"
              value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{position:'relative'}}>
              <input className="form-input" type={show ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))}
                style={{paddingRight: 40}} required />
              <button type="button" onClick={() => setShow(!show)}
                style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'var(--text3)',cursor:'pointer'}}>
                {show ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{width:'100%', justifyContent:'center', marginTop: 8, padding: '11px'}}>
            {loading ? <><span className="spinner" style={{width:16,height:16}}/> Masuk...</>
                     : <><LogIn size={16}/> Masuk</>}
          </button>
        </form>

        <div style={{marginTop:24, padding:16, background:'var(--bg3)', borderRadius:8, fontSize:'0.75rem', color:'var(--text3)'}}>
          <div style={{fontWeight:600, marginBottom:8, color:'var(--text2)'}}>Akun Demo:</div>
          {[
            ['admin@slb.sch.id', 'admin123', 'Admin'],
          ].map(([e, p, r]) => (
            <div key={e} style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
              <span>{r}: <code style={{fontSize:'0.72rem'}}>{e}</code></span>
              <button onClick={() => fill(e, p)} style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer',fontSize:'0.72rem',fontWeight:600}}>Isi</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
