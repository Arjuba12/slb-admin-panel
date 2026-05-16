import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Key, Edit2 } from 'lucide-react'
import { Modal, ConfirmModal, Loading, Empty, RoleBadge, StatusBadge, Avatar, useToast } from '../components/ui'
import api from '../lib/api'

export default function Users() {
  const [list, setList] = useState([])
  const [kelas, setKelas] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [resetPwd, setResetPwd] = useState('')
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (filterRole) params.role = filterRole
      const [usersRes, kelasRes] = await Promise.all([api.get('/users', { params }), api.get('/kelas')])
      setList(usersRes.data || [])
      setKelas(kelasRes.data || [])
    } catch { toast.error('Gagal memuat data') }
    finally { setLoading(false) }
  }, [search, filterRole])

  useEffect(() => { load() }, [load])

  const handleSave = async (form) => {
    try {
      if (modal === 'add') {
        await api.post('/users', form)
        toast.success('Akun berhasil dibuat')
      } else {
        await api.put(`/users/${selected.id}`, form)
        toast.success('Akun berhasil diperbarui')
      }
      setModal(null)
      load()
    } catch (err) { toast.error(err.message || 'Gagal menyimpan') }
  }

  const handleResetPwd = async () => {
    try {
      await api.put(`/users/${selected.id}/reset-password`, { password_baru: resetPwd || '12345678' })
      toast.success('Password berhasil direset')
      setModal(null)
    } catch { toast.error('Gagal reset password') }
  }

  const handleToggleAktif = async (user) => {
    try {
      await api.put(`/users/${user.id}`, { ...user, is_aktif: user.is_aktif ? 0 : 1 })
      toast.success(`Akun ${user.is_aktif ? 'dinonaktifkan' : 'diaktifkan'}`)
      load()
    } catch { toast.error('Gagal mengubah status') }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Manajemen Akun</div>
          <div className="page-subtitle">{list.length} pengguna terdaftar</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setSelected(null); setModal('add') }}>
          <Plus size={15}/> Buat Akun
        </button>
      </div>

      <div className="filters">
        <div style={{position:'relative',flex:1,minWidth:200}}>
          <Search size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--text3)'}}/>
          <input className="filter-input" style={{paddingLeft:32,width:'100%'}} placeholder="Cari nama atau email..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <select className="filter-input" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">Semua Role</option>
          {['admin','kepsek','guru','wali'].map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <Loading/> : list.length === 0 ? <Empty text="Tidak ada akun ditemukan"/> : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Pengguna</th><th>Role</th><th>Kelas</th><th>Login Terakhir</th><th>IP</th><th>Status</th><th>Aksi</th>
              </tr></thead>
              <tbody>
                {list.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <Avatar name={u.nama} size={32}/>
                        <div>
                          <strong>{u.nama}</strong>
                          <div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><RoleBadge role={u.role}/></td>
                    <td style={{fontSize:'0.8rem',color:'var(--text2)'}}>{u.kelas_mengajar || '-'}</td>
                    <td style={{fontSize:'0.75rem',color:'var(--text3)',fontFamily:'var(--mono)'}}>{u.last_login ? new Date(u.last_login).toLocaleString('id-ID') : 'Belum pernah'}</td>
                    <td><code style={{fontSize:'0.72rem'}}>{u.login_ip || '-'}</code></td>
                    <td><StatusBadge active={u.is_aktif}/></td>
                    <td>
                      <div style={{display:'flex',gap:6}}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(u); setModal('edit') }}>Edit</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(u); setResetPwd(''); setModal('reset') }} title="Reset Password"><Key size={12}/></button>
                        <button className={`btn btn-sm ${u.is_aktif ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleAktif(u)}>
                          {u.is_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)}
        title={modal === 'add' ? 'Buat Akun Baru' : 'Edit Akun'}
        footer={null}>
        <UserForm initial={selected} kelas={kelas} onSave={handleSave} onCancel={() => setModal(null)} isNew={modal === 'add'}/>
      </Modal>

      <Modal open={modal === 'reset'} onClose={() => setModal(null)} title="Reset Password"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModal(null)}>Batal</button>
          <button className="btn btn-primary" onClick={handleResetPwd}>Reset Password</button>
        </>}>
        <p style={{color:'var(--text2)',marginBottom:16,fontSize:'0.85rem'}}>
          Reset password untuk <strong style={{color:'var(--text)'}}>{selected?.nama}</strong>
        </p>
        <div className="form-group">
          <label className="form-label">Password Baru</label>
          <input className="form-input" value={resetPwd} onChange={e => setResetPwd(e.target.value)} placeholder="Kosongkan untuk pakai default: 12345678"/>
          <div className="form-hint">Password default: <code>12345678</code></div>
        </div>
      </Modal>
    </>
  )
}

function UserForm({ initial, kelas, onSave, onCancel, isNew }) {
  const [form, setForm] = useState({
    nama: initial?.nama || '',
    email: initial?.email || '',
    password: '',
    role: initial?.role || 'guru',
    no_hp: initial?.no_hp || '',
    nip: initial?.nip || '',
    spesialisasi: initial?.spesialisasi || 'Guru Kelas',
    is_aktif: initial?.is_aktif ?? 1,
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(p => ({...p, [k]: v}))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form }
    if (!isNew && !payload.password) delete payload.password
    try { await onSave(payload) } finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Nama Lengkap *</label>
          <input className="form-input" value={form.nama} onChange={e => set('nama', e.target.value)} required/>
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} required disabled={!isNew}/>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">{isNew ? 'Password *' : 'Password Baru (kosongkan jika tidak diubah)'}</label>
          <input className="form-input" type="password" value={form.password} onChange={e => set('password', e.target.value)} required={isNew} placeholder="Min. 8 karakter"/>
        </div>
        <div className="form-group">
          <label className="form-label">Role *</label>
          <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)} disabled={!isNew}>
            {['admin','kepsek','guru','wali'].map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">No. HP</label>
          <input className="form-input" value={form.no_hp} onChange={e => set('no_hp', e.target.value)} placeholder="08xx-xxxx-xxxx"/>
        </div>
        {form.role === 'guru' && (
          <div className="form-group">
            <label className="form-label">NIP</label>
            <input className="form-input" value={form.nip} onChange={e => set('nip', e.target.value)} placeholder="NIP guru"/>
          </div>
        )}
      </div>
      {form.role === 'guru' && (
        <div className="form-group">
          <label className="form-label">Spesialisasi</label>
          <select className="form-select" value={form.spesialisasi} onChange={e => set('spesialisasi', e.target.value)}>
            {['Guru Kelas','Terapis','Guru Mapel'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      )}
      {!isNew && (
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-select" value={form.is_aktif} onChange={e => set('is_aktif', parseInt(e.target.value))}>
            <option value={1}>Aktif</option>
            <option value={0}>Nonaktif</option>
          </select>
        </div>
      )}
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <><span className="spinner" style={{width:14,height:14}}/> Menyimpan...</> : 'Simpan'}
        </button>
      </div>
    </form>
  )
}
