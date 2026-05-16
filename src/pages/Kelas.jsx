// Kelas.jsx
import { useState, useEffect, useCallback } from 'react'
import { Plus, Users, BookOpen } from 'lucide-react'
import { Modal, Loading, Empty, Badge, useToast } from '../components/ui'
import api from '../lib/api'

export default function Kelas() {
  const [list, setList] = useState([])
  const [tingkat, setTingkat] = useState([])
  const [guru, setGuru] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const toast = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [kelasRes, tingkatRes, guruRes] = await Promise.all([
        api.get('/kelas'), api.get('/tingkat'), api.get('/users/guru')
      ])
      setList(kelasRes.data || [])
      setTingkat(tingkatRes.data || [])
      setGuru(guruRes.data || [])
    } catch { toast.error('Gagal memuat data') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openDetail = async (k) => {
    try {
      const res = await api.get(`/kelas/${k.id}`)
      setDetail(res.data)
      setModal('detail')
    } catch { toast.error('Gagal memuat detail kelas') }
  }

  const handleSave = async (form) => {
    try {
      if (modal === 'add') { await api.post('/kelas', form); toast.success('Kelas berhasil dibuat') }
      else { await api.put(`/kelas/${selected.id}`, form); toast.success('Kelas berhasil diperbarui') }
      setModal(null); load()
    } catch (err) { toast.error(err.message || 'Gagal menyimpan') }
  }

  const assignGuru = async (kelasId, guruId, isWali) => {
    try {
      await api.post(`/kelas/${kelasId}/guru`, { guru_id: guruId, is_wali_kelas: isWali })
      toast.success('Guru berhasil ditugaskan')
      openDetail({ id: kelasId })
    } catch { toast.error('Gagal menugaskan guru') }
  }

  const removeGuru = async (kelasId, guruId) => {
    try {
      await api.delete(`/kelas/${kelasId}/guru/${guruId}`)
      toast.success('Guru berhasil dihapus dari kelas')
      openDetail({ id: kelasId })
    } catch { toast.error('Gagal menghapus guru') }
  }

  return (
    <>
      <div className="page-header">
        <div><div className="page-title">Manajemen Kelas</div><div className="page-subtitle">{list.length} kelas aktif</div></div>
        <button className="btn btn-primary" onClick={() => { setSelected(null); setModal('add') }}><Plus size={15}/> Tambah Kelas</button>
      </div>

      {loading ? <Loading/> : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {list.map(k => (
            <div key={k.id} className="card" style={{cursor:'pointer'}} onClick={() => openDetail(k)}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                <div>
                  <div style={{fontSize:'1.3rem',fontWeight:800}}>{k.nama_kelas}</div>
                  <div style={{fontSize:'0.75rem',color:'var(--text3)',marginTop:2}}>{k.tingkat_nama} · {k.tahun_ajaran}</div>
                </div>
                <Badge color={k.is_aktif ? 'green' : 'red'}>{k.is_aktif ? 'Aktif' : 'Nonaktif'}</Badge>
              </div>
              <div style={{display:'flex',gap:16,fontSize:'0.82rem',color:'var(--text2)'}}>
                <div style={{display:'flex',alignItems:'center',gap:5}}><Users size={13}/>{k.jml_siswa}/{k.kapasitas} siswa</div>
                <div style={{display:'flex',alignItems:'center',gap:5}}><BookOpen size={13}/>{k.nama_wali_kelas || 'Belum ada wali kelas'}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)}
        title={modal === 'add' ? 'Tambah Kelas' : 'Edit Kelas'} footer={null}>
        <KelasForm initial={selected} tingkat={tingkat} onSave={handleSave} onCancel={() => setModal(null)}/>
      </Modal>

      <Modal open={modal === 'detail'} onClose={() => setModal(null)} title={`Detail Kelas ${detail?.nama_kelas || ''}`} size="modal-lg">
        {detail && (
          <div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:20}}>
              {[['Tingkat', detail.tingkat_nama],['Tahun Ajaran', detail.tahun_ajaran],['Kapasitas', `${detail.jml_siswa||0}/${detail.kapasitas} siswa`],['Status', detail.is_aktif ? 'Aktif' : 'Nonaktif']].map(([l,v]) => (
                <div key={l} style={{background:'var(--bg3)',borderRadius:8,padding:'10px 14px'}}>
                  <div style={{fontSize:'0.72rem',color:'var(--text3)',marginBottom:3}}>{l}</div>
                  <div style={{fontWeight:600}}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{fontWeight:700,marginBottom:10,fontSize:'0.85rem'}}>Guru ({detail.guru?.length || 0})</div>
            <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:20}}>
              {(detail.guru || []).map(g => (
                <div key={g.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 12px',background:'var(--bg3)',borderRadius:8}}>
                  <div style={{fontSize:'0.85rem'}}>
                    <strong>{g.nama}</strong>
                    {g.is_wali_kelas && <Badge color="blue" style={{marginLeft:8}}>Wali Kelas</Badge>}
                    <div style={{fontSize:'0.72rem',color:'var(--text3)'}}>{g.spesialisasi}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => removeGuru(detail.id, g.id)}>Hapus</button>
                </div>
              ))}
              <AssignGuruForm kelasId={detail.id} guru={guru.filter(g => !(detail.guru||[]).find(x => x.id === g.guru_id))} onAssign={assignGuru}/>
            </div>

            <div style={{fontWeight:700,marginBottom:10,fontSize:'0.85rem'}}>Siswa ({detail.siswa?.length || 0})</div>
            <div style={{display:'flex',flexDirection:'column',gap:4}}>
              {(detail.siswa || []).map(s => (
                <div key={s.id} style={{display:'flex',alignItems:'center',gap:10,padding:'6px 12px',background:'var(--bg3)',borderRadius:6,fontSize:'0.82rem'}}>
                  <div style={{width:24,height:24,borderRadius:'50%',background:'var(--accent)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.65rem',fontWeight:700,color:'#fff'}}>
                    {s.nama.slice(0,2).toUpperCase()}
                  </div>
                  <span><strong>{s.nama}</strong></span>
                  {s.kebutuhan_khusus && <Badge color="gray">{s.kebutuhan_khusus}</Badge>}
                </div>
              ))}
            </div>

            <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:20}}>
              <button className="btn btn-secondary" onClick={() => { setSelected(detail); setModal('edit') }}>Edit Kelas</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function KelasForm({ initial, tingkat, onSave, onCancel }) {
  const [form, setForm] = useState({ nama_kelas: initial?.nama_kelas || '', tingkat_id: initial?.tingkat_id || '', tahun_ajaran: initial?.tahun_ajaran || '2024/2025', kapasitas: initial?.kapasitas || 10, is_aktif: initial?.is_aktif ?? 1 })
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))
  const submit = async (e) => { e.preventDefault(); setSaving(true); try { await onSave(form) } finally { setSaving(false) } }
  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Nama Kelas *</label><input className="form-input" value={form.nama_kelas} onChange={e=>set('nama_kelas',e.target.value)} required placeholder="VII-A"/></div>
        <div className="form-group"><label className="form-label">Tingkat *</label>
          <select className="form-select" value={form.tingkat_id} onChange={e=>set('tingkat_id',e.target.value)} required>
            <option value="">Pilih...</option>{tingkat.map(t=><option key={t.id} value={t.id}>{t.nama} - {t.keterangan}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Tahun Ajaran</label><input className="form-input" value={form.tahun_ajaran} onChange={e=>set('tahun_ajaran',e.target.value)} placeholder="2024/2025"/></div>
        <div className="form-group"><label className="form-label">Kapasitas</label><input className="form-input" type="number" value={form.kapasitas} onChange={e=>set('kapasitas',e.target.value)}/></div>
      </div>
      {initial && <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.is_aktif} onChange={e=>set('is_aktif',parseInt(e.target.value))}><option value={1}>Aktif</option><option value={0}>Nonaktif</option></select></div>}
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
      </div>
    </form>
  )
}

function AssignGuruForm({ kelasId, guru, onAssign }) {
  const [guruId, setGuruId] = useState('')
  const [isWali, setIsWali] = useState(false)
  const [saving, setSaving] = useState(false)
  const submit = async (e) => { e.preventDefault(); if (!guruId) return; setSaving(true); await onAssign(kelasId, guruId, isWali); setSaving(false); setGuruId(''); setIsWali(false) }
  return (
    <form onSubmit={submit} style={{display:'flex',gap:8,padding:'8px 12px',background:'var(--bg3)',borderRadius:8,alignItems:'center',flexWrap:'wrap'}}>
      <select className="form-select" style={{flex:1,minWidth:150}} value={guruId} onChange={e=>setGuruId(e.target.value)}>
        <option value="">Tambah guru...</option>{guru.map(g=><option key={g.guru_id} value={g.guru_id}>{g.nama} ({g.spesialisasi})</option>)}
      </select>
      <label style={{display:'flex',alignItems:'center',gap:6,fontSize:'0.8rem',color:'var(--text2)',whiteSpace:'nowrap'}}>
        <input type="checkbox" checked={isWali} onChange={e=>setIsWali(e.target.checked)}/> Wali Kelas
      </label>
      <button type="submit" className="btn btn-primary btn-sm" disabled={saving||!guruId}>{saving ? '...' : 'Tugaskan'}</button>
    </form>
  )
}
