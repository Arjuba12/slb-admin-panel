import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit2, Trash2, Eye, Download, Upload } from 'lucide-react'
import { Modal, ConfirmModal, Loading, Empty, Badge, StatusBadge, Avatar, useToast } from '../components/ui'
import api from '../lib/api'

export default function Siswa() {
  const [list, setList] = useState([])
  const [kelas, setKelas] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterKelas, setFilterKelas] = useState('')
  const [filterAktif, setFilterAktif] = useState('')
  const [modal, setModal] = useState(null) // 'add' | 'edit' | 'detail' | 'delete'
  const [selected, setSelected] = useState(null)
  const [waliList, setWaliList] = useState([])
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterKelas) params.kelas_id = filterKelas
      if (filterAktif !== '') params.is_aktif = filterAktif
      if (search) params.search = search
      const [siswaRes, kelasRes] = await Promise.all([api.get('/siswa', { params }), api.get('/kelas')])
      setList(siswaRes.data || [])
      setKelas(kelasRes.data || [])
    } catch { toast.error('Gagal memuat data') }
    finally { setLoading(false) }
  }, [search, filterKelas, filterAktif])

  useEffect(() => { load() }, [load])

  const openAdd = async () => {
    const wRes = await api.get('/users', { params: { role: 'wali' } }).catch(() => ({ data: [] }))
    setWaliList(wRes.data || [])
    setSelected(null)
    setModal('add')
  }

  const openEdit = async (s) => {
    const wRes = await api.get('/users', { params: { role: 'wali' } }).catch(() => ({ data: [] }))
    setWaliList(wRes.data || [])
    setSelected(s)
    setModal('edit')
  }

  const openDetail = async (s) => {
    try {
      const res = await api.get(`/siswa/${s.id}`)
      setSelected(res.data)
      setModal('detail')
    } catch { toast.error('Gagal memuat detail') }
  }

  const handleSave = async (form) => {
    try {
      if (modal === 'add') {
        await api.post('/siswa', form)
        toast.success('Siswa berhasil ditambahkan')
      } else {
        await api.put(`/siswa/${selected.id}`, form)
        toast.success('Data siswa berhasil diperbarui')
      }
      setModal(null)
      load()
    } catch (err) { toast.error(err.message || 'Gagal menyimpan') }
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/siswa/${selected.id}`)
      toast.success('Siswa berhasil dinonaktifkan')
      setModal(null)
      load()
    } catch { toast.error('Gagal menghapus') }
  }

  const kebutuhanColor = (k = '') => {
    if (k.toLowerCase().includes('tunagrahita')) return 'blue'
    if (k.toLowerCase().includes('tunarungu')) return 'green'
    if (k.toLowerCase().includes('autis')) return 'purple'
    return 'gray'
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Manajemen Siswa</div>
          <div className="page-subtitle">{list.length} siswa ditemukan</div>
        </div>
        <div style={{display:'flex',gap:10}}>
          <button className="btn btn-secondary"><Upload size={15}/> Import CSV</button>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={15}/> Tambah Siswa</button>
        </div>
      </div>

      <div className="filters">
        <div style={{position:'relative',flex:1,minWidth:200}}>
          <Search size={14} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--text3)'}}/>
          <input className="filter-input" style={{paddingLeft:32,width:'100%'}} placeholder="Cari nama siswa..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <select className="filter-input" value={filterKelas} onChange={e => setFilterKelas(e.target.value)}>
          <option value="">Semua Kelas</option>
          {kelas.map(k => <option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
        </select>
        <select className="filter-input" value={filterAktif} onChange={e => setFilterAktif(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="1">Aktif</option>
          <option value="0">Nonaktif</option>
        </select>
      </div>

      <div className="card">
        {loading ? <Loading/> : list.length === 0 ? <Empty text="Tidak ada siswa ditemukan"/> : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Siswa</th><th>NISN</th><th>Kelas</th><th>Kebutuhan Khusus</th><th>Wali</th><th>Status</th><th>Aksi</th>
              </tr></thead>
              <tbody>
                {list.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <Avatar name={s.nama} size={32}/>
                        <div>
                          <strong>{s.nama}</strong>
                          <div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{s.jenis_kelamin === 'L' ? '♂' : '♀'} · {s.tgl_lahir ? new Date(s.tgl_lahir).toLocaleDateString('id-ID') : '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td><code>{s.nisn}</code></td>
                    <td>{s.nama_kelas ? <Badge color="blue">{s.nama_kelas}</Badge> : <span style={{color:'var(--text3)'}}>-</span>}</td>
                    <td><Badge color={kebutuhanColor(s.kebutuhan_khusus)}>{s.kebutuhan_khusus || '-'}</Badge></td>
                    <td style={{color:'var(--text3)',fontSize:'0.8rem'}}>{s.nama_wali || '-'}</td>
                    <td><StatusBadge active={s.is_aktif}/></td>
                    <td>
                      <div style={{display:'flex',gap:6}}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openDetail(s)}>Detail</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => { setSelected(s); setModal('delete') }}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)}
        title={modal === 'add' ? 'Tambah Siswa Baru' : 'Edit Data Siswa'}
        size="modal-lg"
        footer={null}>
        <SiswaForm initial={selected} kelas={kelas} waliList={waliList} onSave={handleSave} onCancel={() => setModal(null)}/>
      </Modal>

      {/* Detail Modal */}
      <Modal open={modal === 'detail'} onClose={() => setModal(null)} title="Detail Siswa" size="modal-lg">
        {selected && <SiswaDetail data={selected}/>}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal open={modal === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete}
        title="Nonaktifkan Siswa"
        message={`Apakah Anda yakin ingin menonaktifkan ${selected?.nama}? Data siswa tidak akan dihapus dari sistem.`}/>
    </>
  )
}

function SiswaForm({ initial, kelas, waliList, onSave, onCancel }) {
  const [form, setForm] = useState({
    nisn: initial?.nisn || '',
    nama: initial?.nama || '',
    tgl_lahir: initial?.tgl_lahir?.slice(0,10) || '',
    jenis_kelamin: initial?.jenis_kelamin || 'L',
    alamat: initial?.alamat || '',
    kebutuhan_khusus: initial?.kebutuhan_khusus || '',
    kelas_id: initial?.kelas_id || '',
    tahun_masuk: initial?.tahun_masuk || new Date().getFullYear(),
    wali_user_id: '',
    is_aktif: initial?.is_aktif ?? 1,
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(p => ({...p, [k]: v}))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try { await onSave(form) } finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">NISN *</label>
          <input className="form-input" value={form.nisn} onChange={e => set('nisn', e.target.value)} required placeholder="1234567890"/>
        </div>
        <div className="form-group">
          <label className="form-label">Nama Lengkap *</label>
          <input className="form-input" value={form.nama} onChange={e => set('nama', e.target.value)} required placeholder="Nama siswa"/>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Tanggal Lahir *</label>
          <input className="form-input" type="date" value={form.tgl_lahir} onChange={e => set('tgl_lahir', e.target.value)} required/>
        </div>
        <div className="form-group">
          <label className="form-label">Jenis Kelamin</label>
          <select className="form-select" value={form.jenis_kelamin} onChange={e => set('jenis_kelamin', e.target.value)}>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Kebutuhan Khusus</label>
          <select className="form-select" value={form.kebutuhan_khusus} onChange={e => set('kebutuhan_khusus', e.target.value)}>
            <option value="">Pilih...</option>
            {['Tunagrahita ringan','Tunagrahita sedang','Tunarungu','Tunanetra','Autis','Tunadaksa','Down Syndrome'].map(x => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Kelas</label>
          <select className="form-select" value={form.kelas_id} onChange={e => set('kelas_id', e.target.value)}>
            <option value="">Pilih Kelas...</option>
            {kelas.map(k => <option key={k.id} value={k.id}>{k.nama_kelas} ({k.tahun_ajaran})</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Tahun Masuk</label>
          <input className="form-input" type="number" value={form.tahun_masuk} onChange={e => set('tahun_masuk', e.target.value)} placeholder="2019"/>
        </div>
        <div className="form-group">
          <label className="form-label">Wali Murid</label>
          <select className="form-select" value={form.wali_user_id} onChange={e => set('wali_user_id', e.target.value)}>
            <option value="">Pilih Wali...</option>
            {waliList.map(w => <option key={w.id} value={w.id}>{w.nama}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Alamat</label>
        <textarea className="form-textarea" value={form.alamat} onChange={e => set('alamat', e.target.value)} placeholder="Alamat lengkap..."/>
      </div>
      {initial && (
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

function SiswaDetail({ data }) {
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:24}}>
        <Avatar name={data.nama} size={56}/>
        <div>
          <div style={{fontSize:'1.1rem',fontWeight:700}}>{data.nama}</div>
          <div style={{color:'var(--text3)',fontSize:'0.8rem',marginTop:2}}>{data.kebutuhan_khusus} · {data.nama_kelas || 'Belum ada kelas'}</div>
        </div>
      </div>
      <div className="info-list">
        <div className="info-row"><div className="info-label">NISN</div><div className="info-value"><code>{data.nisn}</code></div></div>
        <div className="info-row"><div className="info-label">Tanggal Lahir</div><div className="info-value">{data.tgl_lahir ? new Date(data.tgl_lahir).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : '-'}</div></div>
        <div className="info-row"><div className="info-label">Jenis Kelamin</div><div className="info-value">{data.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</div></div>
        <div className="info-row"><div className="info-label">Tahun Masuk</div><div className="info-value">{data.tahun_masuk || '-'}</div></div>
        <div className="info-row"><div className="info-label">Wali Murid</div><div className="info-value">{data.nama_wali || '-'}</div></div>
        <div className="info-row"><div className="info-label">Alamat</div><div className="info-value">{data.alamat || '-'}</div></div>
      </div>
      {data.aspek?.length > 0 && (
        <>
          <div className="divider"/>
          <div style={{fontWeight:700,marginBottom:12,fontSize:'0.85rem'}}>Capaian Aspek (30 hari terakhir)</div>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {data.aspek.map(a => (
              <div key={a.kode}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:5,fontSize:'0.8rem'}}>
                  <span style={{color:'var(--text2)'}}>{a.nama}</span>
                  <strong>{a.rata_rata ?? '-'}%</strong>
                </div>
                <div className="progress">
                  <div className="progress-bar" style={{width:`${a.rata_rata||0}%`, background: (a.rata_rata||0)>=75?'var(--green)':(a.rata_rata||0)>=60?'var(--accent)':'var(--red)'}}/>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {data.absensi_bulan_ini?.length > 0 && (
        <>
          <div className="divider"/>
          <div style={{fontWeight:700,marginBottom:12,fontSize:'0.85rem'}}>Absensi Bulan Ini</div>
          <div style={{display:'flex',gap:12}}>
            {data.absensi_bulan_ini.map(a => (
              <div key={a.status} style={{textAlign:'center',padding:'10px 16px',background:'var(--bg3)',borderRadius:8,flex:1}}>
                <div style={{fontSize:'1.3rem',fontWeight:800}}>{a.jumlah}</div>
                <div style={{fontSize:'0.72rem',color:'var(--text3)',marginTop:2}}>{a.status}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
