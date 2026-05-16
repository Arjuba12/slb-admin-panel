import { useState, useEffect } from 'react'
import { Users, GraduationCap, BookOpen, Activity, TrendingUp, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { StatCard, Loading, Badge } from '../components/ui'
import api from '../lib/api'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/admin').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading/>
  if (!data) return null

  return <AdminDashboard data={data} />
}

function AdminDashboard({ data }) {
  return (
    <>
      <div className="stats-grid">
        <StatCard icon={<GraduationCap size={18}/>} label="Total Siswa" value={data.total_siswa} sub="Siswa aktif" color="blue"/>
        <StatCard icon={<Users size={18}/>} label="Total Guru" value={data.total_guru} sub={`+${data.total_terapis || 0} terapis`} color="green"/>
        <StatCard icon={<BookOpen size={18}/>} label="Total Kelas" value={data.total_kelas} sub="Kelas aktif" color="purple"/>
        <StatCard icon={<Activity size={18}/>} label="Status DB" value={data.db_status} sub={`Backup: ${data.last_backup || 'Belum ada'}`} color="yellow"/>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Log Aktivitas Terbaru</div>
            <div className="card-subtitle">Aktivitas sistem real-time</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Waktu</th><th>Pengguna</th><th>Role</th><th>Aksi</th><th>Detail</th>
            </tr></thead>
            <tbody>
              {(data.aktivitas_terbaru || []).slice(0, 15).map(log => (
                <tr key={log.id}>
                  <td style={{fontFamily:'var(--mono)',fontSize:'0.75rem'}}>{new Date(log.created_at).toLocaleString('id-ID')}</td>
                  <td><strong>{log.nama || 'Sistem'}</strong></td>
                  <td>{log.role && <Badge color={roleColors[log.role]}>{log.role}</Badge>}</td>
                  <td><strong>{log.aksi}</strong></td>
                  <td style={{color:'var(--text3)',maxWidth:250,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

const roleColors = { admin: 'purple', kepsek: 'blue', guru: 'green', wali: 'yellow' }

function KepsekDashboard({ data }) {
  const chartData = (data.capaian_per_kelas || []).map(k => ({
    name: k.nama_kelas, value: k.rata_rata || 0
  }))
  const COLORS = ['#4f8ef7','#34d399','#a78bfa','#fbbf24','#f87171','#38bdf8']

  return (
    <>
      <div className="stats-grid">
        <StatCard icon={<GraduationCap size={18}/>} label="Total Siswa" value={data.total_siswa} color="blue"/>
        <StatCard icon={<Users size={18}/>} label="Total Guru" value={data.total_guru} sub={`+${data.total_terapis||0} terapis`} color="green"/>
        <StatCard icon={<CheckCircle size={18}/>} label="Kehadiran Rata" value={`${data.kehadiran_rata||0}%`} sub="Bulan ini" color="purple"/>
        <StatCard icon={<TrendingUp size={18}/>} label="Capaian Rata" value={`${data.capaian_rata||0}%`} sub="Semua aspek" color="yellow"/>
      </div>

      <div className="grid-2" style={{marginBottom:20}}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Capaian Rata per Kelas</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={28}>
              <XAxis dataKey="name" tick={{fontSize:11, fill:'var(--text3)'}} axisLine={false} tickLine={false}/>
              <YAxis domain={[0,100]} tick={{fontSize:11, fill:'var(--text3)'}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,fontSize:12}} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Status Siswa</div>
          </div>
          {data.status_siswa && (
            <div style={{display:'flex',flexDirection:'column',gap:16,marginTop:8}}>
              {[
                { label: 'Berkembang Baik', val: data.status_siswa.berkembang_baik, color: 'var(--green)' },
                { label: 'Cukup Berkembang', val: data.status_siswa.cukup_berkembang, color: 'var(--yellow)' },
                { label: 'Perlu Intervensi', val: data.status_siswa.perlu_intervensi, color: 'var(--red)' },
              ].map(s => (
                <div key={s.label}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:6,fontSize:'0.8rem'}}>
                    <span style={{color:'var(--text2)'}}>{s.label}</span>
                    <strong style={{color:s.color}}>{s.val} Siswa</strong>
                  </div>
                  <div className="progress"><div className="progress-bar" style={{width:`${(s.val/(data.total_siswa||1))*100}%`,background:s.color}}/></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function GuruDashboard({ data }) {
  return (
    <>
      <div className="stats-grid">
        {(data.kelas || []).map(k => (
          <div key={k.id} className="stat-card blue">
            <div className="stat-icon blue"><BookOpen size={18}/></div>
            <div className="stat-label">{k.nama_kelas} {k.is_wali_kelas ? '(Wali Kelas)' : ''}</div>
            <div className="stat-value">{k.jml_siswa}</div>
            <div className="stat-sub">{k.input_hari_ini}/{k.jml_siswa} input hari ini</div>
          </div>
        ))}
        <StatCard icon={<AlertTriangle size={18}/>} label="Pesan Masuk" value={data.pesan_masuk} color="yellow"/>
      </div>

      {(data.siswa_perlu_perhatian || []).length > 0 && (
        <div className="card" style={{marginBottom:20}}>
          <div className="card-header">
            <div className="card-title" style={{color:'var(--red)'}}>⚠ Siswa Perlu Perhatian</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Nama</th><th>Kelas</th><th>Capaian Rata</th><th>Hadir Bulan Ini</th></tr></thead>
              <tbody>
                {data.siswa_perlu_perhatian.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.nama}</strong></td>
                    <td>{s.nama_kelas}</td>
                    <td><Badge color="red">{s.capaian_rata || 0}%</Badge></td>
                    <td>{s.hadir} hari</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
