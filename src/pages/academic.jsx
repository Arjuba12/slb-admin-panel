// Perkembangan.jsx
import { useState, useEffect, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts'
import { Loading, Empty, Badge, Modal, useToast } from '../components/ui'
import api from '../lib/api'

export function Perkembangan() {
  const [kelas, setKelas] = useState([])
  const [selectedKelas, setSelectedKelas] = useState('')
  const [rekap, setRekap] = useState([])
  const [sekolah, setSekolah] = useState([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('sekolah')
  const toast = useToast()

  useEffect(() => {
    api.get('/kelas').then(r => setKelas(r.data||[]))
    api.get('/perkembangan/sekolah/rekap').then(r => setSekolah(r.data||[]))
  }, [])

  const loadRekap = useCallback(async (kelasId) => {
    if (!kelasId) return
    setLoading(true)
    try { const res = await api.get(`/perkembangan/kelas/${kelasId}/rekap`); setRekap(res.data||[]) }
    catch { toast.error('Gagal memuat rekap') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { if (selectedKelas) loadRekap(selectedKelas) }, [selectedKelas])

  const COLORS = { kognitif:'#4f8ef7', sosial:'#34d399', motorik:'#a78bfa', komunikasi:'#fbbf24', bina_diri:'#f87171' }

  const sekolahChart = sekolah.map(k => ({
    name: k.nama_kelas, kognitif: k.kognitif, sosial: k.sosial, motorik: k.motorik, komunikasi: k.komunikasi, rata: k.rata_rata
  }))

  return (
    <>
      <div className="page-header"><div><div className="page-title">Perkembangan Siswa</div></div></div>
      <div className="tabs">
        <button className={`tab${tab==='sekolah'?' active':''}`} onClick={()=>setTab('sekolah')}>Rekap Sekolah</button>
        <button className={`tab${tab==='kelas'?' active':''}`} onClick={()=>setTab('kelas')}>Per Kelas</button>
      </div>

      {tab === 'sekolah' && (
        <>
          <div className="card" style={{marginBottom:20}}>
            <div className="card-header"><div className="card-title">Capaian Rata-rata Per Kelas (30 hari terakhir)</div></div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={sekolahChart} barSize={16}>
                <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text3)'}} axisLine={false} tickLine={false}/>
                <YAxis domain={[0,100]} tick={{fontSize:11,fill:'var(--text3)'}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,fontSize:12}} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
                <Legend wrapperStyle={{fontSize:11,color:'var(--text3)'}}/>
                {Object.entries(COLORS).map(([k,c]) => <Bar key={k} dataKey={k} fill={c} radius={[3,3,0,0]} name={k.charAt(0).toUpperCase()+k.slice(1).replace('_',' ')}/>)}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title">Status per Kelas</div></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Kelas</th><th>Siswa</th><th>Kehadiran</th><th>Kognitif</th><th>Sosial</th><th>Motorik</th><th>Komunikasi</th><th>Rata-rata</th><th>Status</th></tr></thead>
                <tbody>
                  {sekolah.map(k => (
                    <tr key={k.kelas_id}>
                      <td><strong>{k.nama_kelas}</strong></td>
                      <td>{k.jml_siswa}</td>
                      <td>{k.hadir_rata}%</td>
                      {['kognitif','sosial','motorik','komunikasi'].map(asp => (
                        <td key={asp}><span style={{color:k[asp]>=75?'var(--green)':k[asp]>=60?'var(--text)':'var(--red)',fontWeight:600}}>{k[asp]||'-'}</span></td>
                      ))}
                      <td><strong style={{color:k.rata_rata>=75?'var(--green)':k.rata_rata>=60?'var(--accent)':'var(--red)'}}>{k.rata_rata||'-'}%</strong></td>
                      <td><Badge color={k.status==='Baik'?'green':k.status==='Cukup'?'yellow':'red'}>{k.status||'-'}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'kelas' && (
        <>
          <div className="filters">
            <select className="filter-input" value={selectedKelas} onChange={e=>setSelectedKelas(e.target.value)}>
              <option value="">Pilih Kelas...</option>
              {kelas.map(k=><option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
            </select>
          </div>
          {loading ? <Loading/> : rekap.length===0 ? <Empty text="Pilih kelas untuk melihat rekap"/> : (
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Siswa</th><th>Kognitif</th><th>Sosial</th><th>Motorik</th><th>Komunikasi</th><th>Bina Diri</th><th>Hadir</th><th>Alpha</th></tr></thead>
                  <tbody>
                    {rekap.map(s => (
                      <tr key={s.siswa_id}>
                        <td><strong>{s.nama}</strong></td>
                        {['kognitif','sosial','motorik','komunikasi','bina_diri'].map(k => (
                          <td key={k}><span style={{color:s[k]>=75?'var(--green)':s[k]>=60?'var(--text)':'var(--red)',fontWeight:600}}>{s[k]||'-'}</span></td>
                        ))}
                        <td style={{color:'var(--green)'}}>{s.hadir}</td>
                        <td style={{color:s.alpha>0?'var(--red)':'var(--text3)'}}>{s.alpha}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// Absensi
// ─────────────────────────────────────────────────────────────
export function Absensi() {
  const [kelas, setKelas] = useState([])
  const [selectedKelas, setSelectedKelas] = useState('')
  const [rekap, setRekap] = useState([])
  const [loading, setLoading] = useState(false)
  const [bulan, setBulan] = useState(new Date().getMonth()+1)
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const [modal, setModal] = useState(null)
  const [siswaList, setSiswaList] = useState([])
  const [absensiInput, setAbsensiInput] = useState([])
  const toast = useToast()
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

  useEffect(() => { api.get('/kelas').then(r => setKelas(r.data||[])) }, [])

  const loadRekap = useCallback(async () => {
    setLoading(true)
    try { const res = await api.get('/absensi/rekap-bulanan', { params: { kelas_id: selectedKelas||undefined, bulan, tahun } }); setRekap(res.data||[]) }
    catch { toast.error('Gagal memuat rekap') }
    finally { setLoading(false) }
  }, [selectedKelas, bulan, tahun])

  useEffect(() => { loadRekap() }, [loadRekap])

  const openInput = async () => {
    if (!selectedKelas) return toast.info('Pilih kelas dulu')
    const res = await api.get(`/kelas/${selectedKelas}`)
    const siswa = res.data?.siswa || []
    setSiswaList(siswa)
    setAbsensiInput(siswa.map(s => ({ siswa_id: s.id, nama: s.nama, status: 'Hadir', keterangan: '' })))
    setModal('input')
  }

  const handleInputSave = async () => {
    try {
      await api.post('/absensi', { kelas_id: parseInt(selectedKelas), tanggal: new Date().toISOString().slice(0,10), absensi_list: absensiInput.map(a => ({ siswa_id: a.siswa_id, status: a.status, keterangan: a.keterangan })) })
      toast.success('Absensi berhasil disimpan')
      setModal(null); loadRekap()
    } catch (err) { toast.error(err.message||'Gagal') }
  }

  const setStatus = (idx, status) => setAbsensiInput(p => p.map((a,i) => i===idx ? {...a,status} : a))
  const statColors = { Hadir:'green', Sakit:'yellow', Izin:'blue', Alpha:'red' }

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Absensi</div></div>
        <button className="btn btn-primary" onClick={openInput}>Input Absensi Hari Ini</button>
      </div>

      <div className="filters">
        <select className="filter-input" value={selectedKelas} onChange={e=>setSelectedKelas(e.target.value)}>
          <option value="">Semua Kelas</option>{kelas.map(k=><option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
        </select>
        <select className="filter-input" value={bulan} onChange={e=>setBulan(parseInt(e.target.value))}>
          {months.map((m,i)=><option key={i} value={i+1}>{m}</option>)}
        </select>
        <select className="filter-input" value={tahun} onChange={e=>setTahun(parseInt(e.target.value))}>
          {[2023,2024,2025,2026].map(y=><option key={y}>{y}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <Loading/> : rekap.length===0 ? <Empty text="Tidak ada data"/> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Siswa</th><th>Kelas</th><th>Hadir</th><th>Sakit</th><th>Izin</th><th>Alpha</th><th>Total Hari</th><th>% Hadir</th></tr></thead>
              <tbody>
                {rekap.map(s => {
                  const total = (s.hadir||0)+(s.sakit||0)+(s.izin||0)+(s.alpha||0)
                  const pct = total ? Math.round((s.hadir||0)/total*100) : 0
                  return (
                    <tr key={s.id}>
                      <td><strong>{s.nama}</strong></td>
                      <td><Badge color="blue">{s.nama_kelas}</Badge></td>
                      <td style={{color:'var(--green)',fontWeight:600}}>{s.hadir||0}</td>
                      <td style={{color:'var(--yellow)'}}>{s.sakit||0}</td>
                      <td style={{color:'var(--accent)'}}>{s.izin||0}</td>
                      <td style={{color:s.alpha>0?'var(--red)':'var(--text3)',fontWeight:s.alpha>0?700:400}}>{s.alpha||0}</td>
                      <td>{total}</td>
                      <td><span style={{color:pct>=90?'var(--green)':pct>=75?'var(--accent)':'var(--red)',fontWeight:700}}>{pct}%</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal==='input' && (
        <div className="modal-backdrop">
          <div className="modal modal-lg">
            <div className="modal-header">
              <span className="modal-title">Input Absensi — {new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})}</span>
              <button className="modal-close" onClick={()=>setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {absensiInput.map((a,i) => (
                  <div key={a.siswa_id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'var(--bg3)',borderRadius:8}}>
                    <strong style={{flex:1,fontSize:'0.85rem'}}>{a.nama}</strong>
                    <div style={{display:'flex',gap:6}}>
                      {['Hadir','Sakit','Izin','Alpha'].map(s => (
                        <button key={s} onClick={()=>setStatus(i,s)}
                          className={`btn btn-sm ${a.status===s?`btn-${s==='Hadir'?'success':s==='Alpha'?'danger':'secondary'}`:'btn-secondary'}`}
                          style={a.status===s?{background:s==='Hadir'?'var(--green-bg)':s==='Alpha'?'var(--red-bg)':s==='Sakit'?'var(--yellow-bg)':'var(--accent-glow)',color:s==='Hadir'?'var(--green)':s==='Alpha'?'var(--red)':s==='Sakit'?'var(--yellow)':'var(--accent)',border:`1px solid`}:{}}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={()=>setModal(null)}>Batal</button>
              <button className="btn btn-primary" onClick={handleInputSave}>Simpan Absensi</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// PPI
// ─────────────────────────────────────────────────────────────
export function PPI() {
  const [kelas, setKelas] = useState([])
  const [selectedKelas, setSelectedKelas] = useState('')
  const [list, setList] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  useEffect(() => { api.get('/kelas').then(r => setKelas(r.data||[])) }, [])

  const load = useCallback(async (kelasId) => {
    if (!kelasId) return
    setLoading(true)
    try { const res = await api.get(`/ppi/kelas/${kelasId}`); setList(res.data||[]) }
    catch { toast.error('Gagal memuat PPI') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load(selectedKelas) }, [selectedKelas])

  const viewDetail = async (id) => {
    try { const res = await api.get(`/ppi/${id}`); setDetail(res.data) }
    catch { toast.error('Gagal') }
  }

  const statusColor = { Aktif:'green', Selesai:'blue', Draft:'gray' }

  return (
    <>
      <div className="page-header"><div><div className="page-title">Program Pembelajaran Individual (PPI)</div></div></div>
      <div className="filters">
        <select className="filter-input" value={selectedKelas} onChange={e=>setSelectedKelas(e.target.value)}>
          <option value="">Pilih Kelas...</option>{kelas.map(k=><option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <Loading/> : list.length===0 ? <Empty text={selectedKelas?'Belum ada PPI':'Pilih kelas untuk melihat PPI'}/> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Siswa</th><th>Semester</th><th>Tahun Ajaran</th><th>Guru</th><th>Target</th><th>Tercapai</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {list.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.nama_siswa}</strong><div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{p.kebutuhan_khusus}</div></td>
                    <td>Semester {p.semester}</td>
                    <td>{p.tahun_ajaran}</td>
                    <td style={{color:'var(--text3)'}}>{p.nama_guru}</td>
                    <td>{p.total_target}</td>
                    <td><span style={{color:'var(--green)',fontWeight:700}}>{p.tercapai}</span>/{p.total_target}</td>
                    <td><Badge color={statusColor[p.status]||'gray'}>{p.status}</Badge></td>
                    <td><button className="btn btn-secondary btn-sm" onClick={() => viewDetail(p.id)}>Detail</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setDetail(null)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <span className="modal-title">PPI — {detail.nama_siswa}</span>
              <button className="modal-close" onClick={()=>setDetail(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="info-list" style={{marginBottom:16}}>
                <div className="info-row"><div className="info-label">Siswa</div><div className="info-value">{detail.nama_siswa}</div></div>
                <div className="info-row"><div className="info-label">Kebutuhan</div><div className="info-value">{detail.kebutuhan_khusus}</div></div>
                <div className="info-row"><div className="info-label">Guru</div><div className="info-value">{detail.nama_guru}</div></div>
                <div className="info-row"><div className="info-label">Periode</div><div className="info-value">Semester {detail.semester} – {detail.tahun_ajaran}</div></div>
                {detail.target_utama && <div className="info-row"><div className="info-label">Target Utama</div><div className="info-value">{detail.target_utama}</div></div>}
              </div>
              <div style={{fontWeight:700,marginBottom:10,fontSize:'0.85rem'}}>Detail Target per Aspek</div>
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {(detail.detail||[]).map(d => (
                  <div key={d.id} style={{padding:'12px 14px',background:'var(--bg3)',borderRadius:8}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                      <strong style={{fontSize:'0.85rem'}}>{d.aspek_nama}</strong>
                      <Badge color={d.status==='Tercapai'?'green':d.status==='Berjalan'?'blue':'gray'}>{d.status}</Badge>
                    </div>
                    <div style={{fontSize:'0.82rem',color:'var(--text2)',marginBottom:8}}>{d.target}</div>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div className="progress" style={{flex:1}}><div className="progress-bar blue" style={{width:`${d.progress||0}%`}}/></div>
                      <span style={{fontSize:'0.75rem',color:'var(--text3)',width:32,textAlign:'right'}}>{d.progress||0}%</span>
                    </div>
                    {d.catatan && <div style={{fontSize:'0.75rem',color:'var(--text3)',marginTop:6,fontStyle:'italic'}}>{d.catatan}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// Pesan
// ─────────────────────────────────────────────────────────────
export function AspekPPI() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/aspek')
      setList(res.data || [])
    } catch {
      toast.error('Gagal memuat aspek PPI')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (form) => {
    try {
      await api.put(`/aspek/${form.id}`, {
        bobot: Number(form.bobot) || 0,
        deskripsi: form.deskripsi || ''
      })
      toast.success('Aspek PPI diperbarui')
      setEditing(null)
      load()
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan aspek')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Aspek PPI</div>
          <div className="page-subtitle">Kelola bobot dan deskripsi aspek perkembangan</div>
        </div>
      </div>

      <div className="card">
        {loading ? <Loading/> : list.length === 0 ? <Empty text="Belum ada aspek"/> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Kode</th><th>Aspek</th><th>Bobot</th><th>Deskripsi</th><th>Aksi</th></tr></thead>
              <tbody>
                {list.map(a => (
                  <tr key={a.id}>
                    <td><Badge color="blue">{a.kode}</Badge></td>
                    <td><strong>{a.nama}</strong></td>
                    <td>{a.bobot}%</td>
                    <td style={{color:'var(--text3)',maxWidth:360}}>{a.deskripsi || '-'}</td>
                    <td><button className="btn btn-secondary btn-sm" onClick={() => setEditing(a)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Edit ${editing?.nama || 'Aspek'}`} footer={null}>
        {editing && <AspekForm initial={editing} onSave={save} onCancel={() => setEditing(null)}/>}
      </Modal>
    </>
  )
}

function AspekForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try { await onSave(form) }
    finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Kode</label>
          <input className="form-input" value={form.kode || ''} disabled/>
        </div>
        <div className="form-group">
          <label className="form-label">Bobot (%)</label>
          <input type="number" min="0" max="100" className="form-input" value={form.bobot || 0} onChange={e => set('bobot', e.target.value)}/>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Nama Aspek</label>
        <input className="form-input" value={form.nama || ''} disabled/>
      </div>
      <div className="form-group">
        <label className="form-label">Deskripsi</label>
        <textarea className="form-textarea" value={form.deskripsi || ''} onChange={e => set('deskripsi', e.target.value)}/>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
      </div>
    </form>
  )
}

export function Pesan() {
  const [kontak, setKontak] = useState([])
  const [selected, setSelected] = useState(null)
  const [thread, setThread] = useState([])
  const [input, setInput] = useState('')
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const toast = useToast()
  useEffect(() => {
    api.get('/pesan/kontak').then(r => setKontak(r.data||[]))
  }, [])

  const openChat = async (k) => {
    setSelected(k)
    setLoading(true)
    try { const res = await api.get(`/pesan/percakapan/${k.id}`); setThread(res.data||[]) }
    catch { toast.error('Gagal memuat percakapan') }
    finally { setLoading(false) }
  }

  const send = async () => {
    if (!input.trim() || !selected) return
    try {
      await api.post('/pesan', { penerima_id: selected.id, isi: input })
      setInput('')
      openChat(selected)
    } catch { toast.error('Gagal mengirim') }
  }

  const roleColor = { admin:'purple', kepsek:'blue', guru:'green', wali:'yellow' }

  return (
    <div style={{display:'flex',gap:16,height:'calc(100vh - 140px)'}}>
      {/* Sidebar kontak */}
      <div style={{width:260,flexShrink:0,background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:12,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        <div style={{padding:'14px 16px',borderBottom:'1px solid var(--border)',fontWeight:700,fontSize:'0.85rem'}}>Kontak ({kontak.length})</div>
        <div style={{flex:1,overflowY:'auto'}}>
          {kontak.map(k => (
            <div key={k.id} onClick={() => openChat(k)}
              style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',cursor:'pointer',background:selected?.id===k.id?'var(--accent-glow)':'none',borderLeft:selected?.id===k.id?'2px solid var(--accent)':'2px solid transparent',transition:'all 0.15s'}}>
              <div style={{width:34,height:34,borderRadius:'50%',background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.75rem',fontWeight:700,color:'#fff',flexShrink:0}}>
                {k.nama.slice(0,2).toUpperCase()}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:'0.82rem',fontWeight:600,color:'var(--text)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{k.nama}</div>
                <div style={{fontSize:'0.7rem',color:'var(--text3)'}}>{k.role}</div>
              </div>
              {k.unread > 0 && <span style={{background:'var(--red)',color:'#fff',fontSize:'0.65rem',fontWeight:700,padding:'1px 6px',borderRadius:99}}>{k.unread}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{flex:1,background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:12,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        {!selected ? (
          <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text3)',flexDirection:'column',gap:8}}>
            <div style={{fontSize:32}}>💬</div>
            <div>Pilih kontak untuk memulai percakapan</div>
          </div>
        ) : (
          <>
            <div style={{padding:'12px 16px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:10}}>
              <div style={{width:32,height:32,borderRadius:'50%',background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.75rem',fontWeight:700,color:'#fff'}}>
                {selected.nama.slice(0,2).toUpperCase()}
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:'0.85rem'}}>{selected.nama}</div>
                <div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{selected.role}</div>
              </div>
            </div>
            <div style={{flex:1,overflowY:'auto',padding:'16px',display:'flex',flexDirection:'column',gap:10}}>
              {loading ? <div style={{textAlign:'center',color:'var(--text3)'}}>Memuat...</div> :
                thread.length === 0 ? <div style={{textAlign:'center',color:'var(--text3)'}}>Belum ada pesan</div> :
                thread.map(m => {
                  const isSelf = m.pengirim_id !== selected.id
                  return (
                    <div key={m.id} style={{display:'flex',justifyContent:isSelf?'flex-end':'flex-start'}}>
                      <div style={{maxWidth:'70%',padding:'10px 14px',borderRadius:isSelf?'14px 14px 4px 14px':'14px 14px 14px 4px',background:isSelf?'var(--accent)':'var(--bg3)',fontSize:'0.83rem',lineHeight:1.5}}>
                        <div>{m.isi}</div>
                        <div style={{fontSize:'0.68rem',opacity:0.6,marginTop:4,textAlign:isSelf?'right':'left'}}>{new Date(m.created_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</div>
                      </div>
                    </div>
                  )
                })
              }
            </div>
            <div style={{padding:'12px 16px',borderTop:'1px solid var(--border)',display:'flex',gap:10}}>
              <input className="form-input" style={{flex:1}} value={input} onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Tulis pesan..."/>
              <button className="btn btn-primary" onClick={send}>Kirim</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
