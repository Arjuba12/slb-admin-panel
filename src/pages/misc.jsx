// Pengumuman.jsx
import { useState, useEffect, useCallback } from 'react'
import { Plus, Send, Eye, BookOpen } from 'lucide-react'
import { Modal, Loading, Empty, Badge, Avatar, useToast } from '../components/ui'
import api from '../lib/api'

export function Pengumuman() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try { const res = await api.get('/pengumuman'); setList(res.data || []) }
    catch { toast.error('Gagal memuat pengumuman') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async (form) => {
    try {
      await api.post('/pengumuman', form)
      toast.success('Pengumuman berhasil dikirim')
      setModal(null); load()
    } catch (err) { toast.error(err.message || 'Gagal') }
  }

  const targetLabel = { semua: 'Semua', guru: 'Guru', wali: 'Wali Murid', kepsek: 'Kepsek' }
  const targetColor = { semua: 'blue', guru: 'green', wali: 'yellow', kepsek: 'purple' }

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Pengumuman</div><div className="page-subtitle">{list.length} pengumuman</div></div>
        <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={15}/> Buat Pengumuman</button>
      </div>

      {loading ? <Loading/> : list.length === 0 ? <Empty text="Belum ada pengumuman"/> : (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {list.map(p => (
            <div key={p.id} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                    <strong style={{fontSize:'0.95rem'}}>{p.judul}</strong>
                    <Badge color={targetColor[p.target_role]}>{targetLabel[p.target_role]}</Badge>
                    {p.nama_kelas && <Badge color="gray">{p.nama_kelas}</Badge>}
                    {!p.sudah_dibaca && <Badge color="red">Baru</Badge>}
                  </div>
                  <div style={{fontSize:'0.78rem',color:'var(--text3)',marginTop:4}}>
                    Oleh {p.nama_pengirim} · {new Date(p.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}
                  </div>
                </div>
                <div style={{fontSize:'0.75rem',color:'var(--text3)',textAlign:'right',whiteSpace:'nowrap',marginLeft:16}}>
                  <div>{p.total_dibaca}/{p.total_penerima} dibaca</div>
                </div>
              </div>
              <p style={{color:'var(--text2)',fontSize:'0.85rem',lineHeight:1.6,marginTop:8}}>{p.isi}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal === 'add'} onClose={() => setModal(null)} title="Buat Pengumuman Baru" footer={null}>
        <PengumumanForm onSave={handleSave} onCancel={() => setModal(null)}/>
      </Modal>
    </>
  )
}

function PengumumanForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ judul: '', isi: '', target_role: 'semua', kelas_id: '', status: 'Terkirim' })
  const [kelas, setKelas] = useState([])
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  useEffect(() => {
    api.get('/kelas').then(r => setKelas(r.data || [])).catch(() => setKelas([]))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try { await onSave({ ...form, kelas_id: form.kelas_id || null }) }
    finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-group"><label className="form-label">Judul *</label><input className="form-input" value={form.judul} onChange={e=>set('judul',e.target.value)} required placeholder="Judul pengumuman"/></div>
      <div className="form-group"><label className="form-label">Isi Pengumuman *</label><textarea className="form-textarea" style={{minHeight:120}} value={form.isi} onChange={e=>set('isi',e.target.value)} required placeholder="Tulis isi pengumuman..."/></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Penerima</label>
          <select className="form-select" value={form.target_role} onChange={e=>set('target_role',e.target.value)}>
            <option value="semua">Semua (Guru + Wali Murid)</option>
            <option value="guru">Guru saja</option>
            <option value="wali">Wali Murid saja</option>
            <option value="kepsek">Kepsek saja</option>
          </select>
        </div>
        <div className="form-group"><label className="form-label">Kelas Tujuan</label>
          <select className="form-select" value={form.kelas_id} onChange={e=>set('kelas_id',e.target.value)}>
            <option value="">Semua kelas</option>
            {kelas.map(k => <option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Status</label>
          <select className="form-select" value={form.status} onChange={e=>set('status',e.target.value)}>
            <option value="Terkirim">Kirim Sekarang</option>
            <option value="Draft">Simpan Draft</option>
          </select>
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}><Send size={14}/> {saving ? 'Mengirim...' : 'Kirim'}</button>
      </div>
    </form>
  )
}

// ─────────────────────────────────────────────────────────────
// Laporan
// ─────────────────────────────────────────────────────────────
export function Laporan() {
  const [list, setList] = useState([])
  const [kelas, setKelas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [rekapData, setRekapData] = useState(null)
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [lapRes, kelasRes] = await Promise.all([api.get('/laporan'), api.get('/kelas')])
      setList(lapRes.data || []); setKelas(kelasRes.data || [])
    } catch { toast.error('Gagal memuat laporan') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleGenerate = async (form) => {
    try {
      await api.post('/laporan/generate', form)
      toast.success('Laporan berhasil dibuat')
      setModal(null); load()
    } catch (err) { toast.error(err.message || 'Gagal') }
  }

  const viewRekap = async (kelasId) => {
    try {
      const res = await api.get(`/laporan/kelas/${kelasId}`)
      setRekapData(res.data)
      setModal('rekap')
    } catch { toast.error('Gagal memuat rekap') }
  }

  const tipeColor = { Bulanan:'blue', Semester:'green', Tahunan:'purple', Kelas:'yellow' }

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Laporan</div></div>
        <div style={{display:'flex',gap:10}}>
          <button className="btn btn-secondary" onClick={() => setModal('rekap-pilih')}>Lihat Rekap Kelas</button>
          <button className="btn btn-primary" onClick={() => setModal('generate')}><Plus size={15}/> Generate Laporan</button>
        </div>
      </div>

      {loading ? <Loading/> : (
        <div className="card">
          {list.length === 0 ? <Empty text="Belum ada laporan"/> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Judul</th><th>Tipe</th><th>Periode</th><th>Kelas</th><th>Siswa</th><th>Dibuat Oleh</th><th>Tanggal</th><th>Aksi</th></tr></thead>
                <tbody>
                  {list.map(l => (
                    <tr key={l.id}>
                      <td><strong>{l.judul}</strong></td>
                      <td><Badge color={tipeColor[l.tipe]||'gray'}>{l.tipe}</Badge></td>
                      <td>{l.periode}</td>
                      <td>{l.nama_kelas || 'Semua'}</td>
                      <td>{l.total_siswa}</td>
                      <td style={{color:'var(--text3)'}}>{l.nama_pembuat}</td>
                      <td style={{fontFamily:'var(--mono)',fontSize:'0.75rem'}}>{new Date(l.created_at).toLocaleDateString('id-ID')}</td>
                      <td><button className="btn btn-secondary btn-sm">Unduh</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal open={modal === 'generate'} onClose={() => setModal(null)} title="Generate Laporan Baru" footer={null}>
        <LaporanForm kelas={kelas} onSave={handleGenerate} onCancel={() => setModal(null)}/>
      </Modal>

      <Modal open={modal === 'rekap-pilih'} onClose={() => setModal(null)} title="Pilih Kelas untuk Rekap"
        footer={null}>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {kelas.map(k => (
            <button key={k.id} className="btn btn-secondary" style={{justifyContent:'flex-start'}} onClick={() => { setModal(null); viewRekap(k.id) }}>
              <BookOpen size={14}/> {k.nama_kelas} – {k.tahun_ajaran} ({k.jml_siswa} siswa)
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={modal === 'rekap'} onClose={() => setModal(null)} title={`Rekap Kelas ${rekapData?.kelas?.nama_kelas||''}`} size="modal-lg">
        {rekapData && <RekapKelasView data={rekapData}/>}
      </Modal>
    </>
  )
}

function LaporanForm({ kelas, onSave, onCancel }) {
  const [form, setForm] = useState({ tipe: 'Bulanan', periode: '', kelas_id: '' })
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))
  const submit = async (e) => { e.preventDefault(); setSaving(true); try { await onSave(form) } finally { setSaving(false) } }
  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Tipe Laporan</label>
          <select className="form-select" value={form.tipe} onChange={e=>set('tipe',e.target.value)}>
            {['Bulanan','Semester','Tahunan','Kelas'].map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Periode *</label>
          <input className="form-input" value={form.periode} onChange={e=>set('periode',e.target.value)} required placeholder="Mis: November 2024 / Semester 1 2024"/>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Kelas (Kosongkan untuk semua kelas)</label>
        <select className="form-select" value={form.kelas_id} onChange={e=>set('kelas_id',e.target.value)}>
          <option value="">Semua Kelas</option>{kelas.map(k=><option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
        </select>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Membuat...':'Generate'}</button>
      </div>
    </form>
  )
}

function RekapKelasView({ data }) {
  return (
    <div>
      <div style={{marginBottom:16,padding:12,background:'var(--bg3)',borderRadius:8,fontSize:'0.82rem',color:'var(--text2)'}}>
        <strong style={{color:'var(--text)'}}>{data.kelas?.nama_kelas}</strong> — {data.kelas?.tingkat} · Periode: {data.periode}
        <br/>{data.catatan_naratif && <em style={{color:'var(--text3)',display:'block',marginTop:6}}>{data.catatan_naratif}</em>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Nama</th><th>Kognitif</th><th>Sosial</th><th>Motorik</th><th>Komunikasi</th><th>Bina Diri</th><th>Hadir</th><th>Alpha</th></tr></thead>
          <tbody>
            {(data.siswa || []).map(s => (
              <tr key={s.id}>
                <td><strong>{s.nama}</strong></td>
                {['kognitif','sosial','motorik','komunikasi','bina_diri'].map(k => (
                  <td key={k}><span style={{color: s[k]>=75?'var(--green)':s[k]>=60?'var(--text)':'var(--red)',fontWeight:600}}>{s[k]||'-'}</span></td>
                ))}
                <td style={{color:'var(--green)'}}>{s.hadir}</td>
                <td style={{color: s.alpha>0?'var(--red)':'var(--text3)'}}>{s.alpha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Log Aktivitas
// ─────────────────────────────────────────────────────────────
export function LogAktivitas() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [tanggal, setTanggal] = useState('')
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: 100 }
      if (tanggal) params.tanggal = tanggal
      const res = await api.get('/log', { params })
      setList(res.data || [])
    } catch { toast.error('Gagal memuat log') }
    finally { setLoading(false) }
  }, [tanggal])

  useEffect(() => { load() }, [load])

  const roleColors = { admin:'purple', kepsek:'blue', guru:'green', wali:'yellow' }

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Log Aktivitas</div><div className="page-subtitle">{list.length} entri</div></div>
        <button className="btn btn-secondary" onClick={load}>Refresh</button>
      </div>
      <div className="filters">
        <input type="date" className="filter-input" value={tanggal} onChange={e=>setTanggal(e.target.value)}/>
        {tanggal && <button className="btn btn-secondary btn-sm" onClick={() => setTanggal('')}>Reset</button>}
      </div>
      <div className="card">
        {loading ? <Loading/> : list.length === 0 ? <Empty text="Tidak ada log"/> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Role</th><th>Aksi</th><th>Detail</th><th>IP</th></tr></thead>
              <tbody>
                {list.map(l => (
                  <tr key={l.id}>
                    <td style={{fontFamily:'var(--mono)',fontSize:'0.75rem',whiteSpace:'nowrap'}}>{new Date(l.created_at).toLocaleString('id-ID')}</td>
                    <td><strong>{l.nama||'Sistem'}</strong></td>
                    <td>{l.role && <span className={`badge ${roleColors[l.role]||'gray'}`}>{l.role}</span>}</td>
                    <td><strong>{l.aksi}</strong></td>
                    <td style={{color:'var(--text3)',maxWidth:220,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{l.detail}</td>
                    <td><code style={{fontSize:'0.72rem'}}>{l.ip_address||'-'}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// Pengaturan
// ─────────────────────────────────────────────────────────────
export function Pengaturan() {
  const [settings, setSettings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [vals, setVals] = useState({})
  const toast = useToast()

  useEffect(() => {
    api.get('/pengaturan').then(r => {
      setSettings(r.data || [])
      const v = {}; (r.data||[]).forEach(s => v[s.kunci] = s.nilai); setVals(v)
    }).finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      const settingsArr = Object.entries(vals).map(([kunci, nilai]) => ({ kunci, nilai }))
      await api.put('/pengaturan', { settings: settingsArr })
      toast.success('Pengaturan berhasil disimpan')
    } catch { toast.error('Gagal menyimpan') }
    finally { setSaving(false) }
  }

  const toggle = (k) => setVals(p => ({...p, [k]: p[k]==='true'?'false':'true'}))
  const setVal = (k, v) => setVals(p => ({...p, [k]: v}))

  const boolKeys = ['notif_input_ke_kepsek','notif_email_wali','pengingat_absensi_guru','backup_otomatis','alert_absen_3x']
  const textKeys = ['nama_sekolah','tahun_ajaran_aktif','semester_aktif']
  const labels = {
    nama_sekolah: 'Nama Sekolah', tahun_ajaran_aktif: 'Tahun Ajaran Aktif', semester_aktif: 'Semester Aktif',
    notif_input_ke_kepsek: 'Notif input terlambat ke kepsek', notif_email_wali: 'Email laporan ke wali murid',
    pengingat_absensi_guru: 'Pengingat absensi untuk guru', backup_otomatis: 'Backup otomatis harian',
    alert_absen_3x: 'Alert siswa absen 3x berturut-turut'
  }

  if (loading) return <Loading/>

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Pengaturan Sistem</div></div>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?'Menyimpan...':'Simpan Pengaturan'}</button>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><div className="card-title">Pengaturan Umum</div></div>
          {textKeys.map(k => (
            <div key={k} className="form-group">
              <label className="form-label">{labels[k]||k}</label>
              <input className="form-input" value={vals[k]||''} onChange={e=>setVal(k,e.target.value)}/>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Pengaturan Notifikasi &amp; Backup</div></div>
          {boolKeys.map(k => (
            <div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
              <span style={{fontSize:'0.85rem',color:'var(--text2)'}}>{labels[k]||k}</span>
              <button onClick={() => toggle(k)} style={{width:44,height:24,borderRadius:12,border:'none',cursor:'pointer',background:vals[k]==='true'?'var(--accent)':'var(--bg3)',position:'relative',transition:'background 0.2s',flexShrink:0}}>
                <span style={{position:'absolute',top:3,width:18,height:18,borderRadius:'50%',background:'#fff',transition:'left 0.2s',left:vals[k]==='true'?23:3}}/>
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// Kegiatan / Kalender
// ─────────────────────────────────────────────────────────────
export function Kegiatan() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [bulan, setBulan] = useState(new Date().getMonth()+1)
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try { const res = await api.get('/kegiatan', { params: { bulan, tahun } }); setList(res.data||[]) }
    catch { toast.error('Gagal memuat kegiatan') }
    finally { setLoading(false) }
  }, [bulan, tahun])

  useEffect(() => { load() }, [load])

  const handleSave = async (form) => {
    try { await api.post('/kegiatan', form); toast.success('Kegiatan ditambahkan'); setModal(null); load() }
    catch (err) { toast.error(err.message||'Gagal') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus kegiatan ini?')) return
    try { await api.delete(`/kegiatan/${id}`); toast.success('Kegiatan dihapus'); load() }
    catch { toast.error('Gagal menghapus') }
  }

  const tipeColor = { Konsultasi:'blue', 'Acara Sekolah':'green', 'Pembagian Rapor':'purple', Lainnya:'gray' }
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Kalender Kegiatan</div></div>
        <button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={15}/> Tambah Kegiatan</button>
      </div>

      <div className="filters">
        <select className="filter-input" value={bulan} onChange={e=>setBulan(parseInt(e.target.value))}>
          {months.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
        </select>
        <select className="filter-input" value={tahun} onChange={e=>setTahun(parseInt(e.target.value))}>
          {[2023,2024,2025,2026].map(y=><option key={y}>{y}</option>)}
        </select>
      </div>

      {loading ? <Loading/> : list.length===0 ? <Empty text="Tidak ada kegiatan bulan ini"/> : (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {list.map(k => (
            <div key={k.id} className="card" style={{display:'flex',alignItems:'center',gap:16}}>
              {k.banner_url && (
                <img src={k.banner_url} alt="" style={{width:96,height:64,objectFit:'cover',borderRadius:8,border:'1px solid var(--border)',flexShrink:0}}/>
              )}
              <div style={{width:52,height:52,background:'var(--accent-glow)',borderRadius:10,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <div style={{fontSize:'1.3rem',fontWeight:800,color:'var(--accent)',lineHeight:1}}>{new Date(k.tanggal).getDate()}</div>
                <div style={{fontSize:'0.65rem',color:'var(--text3)'}}>{months[new Date(k.tanggal).getMonth()]}</div>
              </div>
              <div style={{flex:1}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:3}}>
                  <strong>{k.judul}</strong>
                  <span className={`badge ${tipeColor[k.tipe]||'gray'}`}>{k.tipe}</span>
                </div>
                <div style={{fontSize:'0.78rem',color:'var(--text3)'}}>
                  {k.waktu_mulai && `${k.waktu_mulai}${k.waktu_selesai?` – ${k.waktu_selesai}`:''} · `}
                  {k.lokasi || 'Lokasi belum ditentukan'}
                </div>
                {k.deskripsi && <div style={{fontSize:'0.78rem',color:'var(--text3)',marginTop:4}}>{k.deskripsi}</div>}
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(k.id)}>Hapus</button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal==='add'} onClose={() => setModal(null)} title="Tambah Kegiatan" footer={null}>
        <KegiatanForm onSave={handleSave} onCancel={() => setModal(null)}/>
      </Modal>
    </>
  )
}

function KegiatanForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ judul:'', deskripsi:'', tanggal:'', waktu_mulai:'', waktu_selesai:'', lokasi:'', banner_url:'', tipe:'Lainnya' })
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))
  const submit = async (e) => { e.preventDefault(); setSaving(true); try { await onSave(form) } finally { setSaving(false) } }
  return (
    <form onSubmit={submit}>
      <div className="form-group"><label className="form-label">Judul Kegiatan *</label><input className="form-input" value={form.judul} onChange={e=>set('judul',e.target.value)} required/></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Tanggal *</label><input type="date" className="form-input" value={form.tanggal} onChange={e=>set('tanggal',e.target.value)} required/></div>
        <div className="form-group"><label className="form-label">Tipe</label>
          <select className="form-select" value={form.tipe} onChange={e=>set('tipe',e.target.value)}>
            {['Konsultasi','Acara Sekolah','Pembagian Rapor','Lainnya'].map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Waktu Mulai</label><input type="time" className="form-input" value={form.waktu_mulai} onChange={e=>set('waktu_mulai',e.target.value)}/></div>
        <div className="form-group"><label className="form-label">Waktu Selesai</label><input type="time" className="form-input" value={form.waktu_selesai} onChange={e=>set('waktu_selesai',e.target.value)}/></div>
      </div>
      <div className="form-group"><label className="form-label">Lokasi</label><input className="form-input" value={form.lokasi} onChange={e=>set('lokasi',e.target.value)} placeholder="Mis: Aula sekolah, Online (Zoom)"/></div>
      <div className="form-group"><label className="form-label">URL Banner</label><input className="form-input" value={form.banner_url} onChange={e=>set('banner_url',e.target.value)} placeholder="https://..."/></div>
      <div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.deskripsi} onChange={e=>set('deskripsi',e.target.value)}/></div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Menyimpan...':'Simpan'}</button>
      </div>
    </form>
  )
}

