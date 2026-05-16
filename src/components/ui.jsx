import { useState, useEffect, useCallback } from 'react'
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react'

// ─── Toast ───────────────────────────────────────────────────
let _addToast = null
export function useToast() {
  return {
    success: (msg) => _addToast?.({ type: 'success', msg }),
    error: (msg) => _addToast?.({ type: 'error', msg }),
    info: (msg) => _addToast?.({ type: 'info', msg }),
  }
}
export function ToastContainer() {
  const [toasts, setToasts] = useState([])
  _addToast = useCallback((t) => {
    const id = Date.now()
    setToasts(p => [...p, { ...t, id }])
    setTimeout(() => setToasts(p => p.filter(x => x.id !== id)), 3500)
  }, [])
  const icons = { success: <CheckCircle size={16}/>, error: <AlertCircle size={16}/>, info: <Info size={16}/> }
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          {icons[t.type]} {t.msg}
          <button onClick={() => setToasts(p => p.filter(x => x.id !== t.id))} style={{marginLeft:'auto', background:'none', border:'none', color:'inherit', cursor:'pointer', opacity:.6}}><X size={14}/></button>
        </div>
      ))}
    </div>
  )
}

// ─── Modal ───────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size = '' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])
  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal ${size}`}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}><X size={18}/></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Confirm Modal ───────────────────────────────────────────
export function ConfirmModal({ open, onClose, onConfirm, title = 'Konfirmasi', message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Batal</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <><span className="spinner" style={{width:14,height:14}}/> Memproses...</> : 'Ya, Lanjutkan'}
        </button>
      </>}>
      <p style={{color:'var(--text2)', lineHeight:1.6}}>{message}</p>
    </Modal>
  )
}

// ─── Loading ─────────────────────────────────────────────────
export function Loading({ text = 'Memuat data...' }) {
  return (
    <div className="loading-screen">
      <span className="spinner"/>
      <span>{text}</span>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────
export function Empty({ icon, text = 'Tidak ada data' }) {
  return (
    <div className="empty-state">
      {icon}
      <p>{text}</p>
    </div>
  )
}

// ─── Badge ───────────────────────────────────────────────────
export function Badge({ color = 'gray', children }) {
  return <span className={`badge ${color}`}>{children}</span>
}

// ─── Role badge ──────────────────────────────────────────────
const roleColors = { admin: 'purple', kepsek: 'blue', guru: 'green', wali: 'yellow' }
const roleLabels = { admin: 'Admin', kepsek: 'Kepsek', guru: 'Guru', wali: 'Wali Murid' }
export function RoleBadge({ role }) {
  return <Badge color={roleColors[role] || 'gray'}>{roleLabels[role] || role}</Badge>
}

// ─── Status badge ────────────────────────────────────────────
export function StatusBadge({ active }) {
  return <Badge color={active ? 'green' : 'red'}>{active ? 'Aktif' : 'Nonaktif'}</Badge>
}

// ─── Avatar ──────────────────────────────────────────────────
const colors = ['#4f8ef7','#34d399','#a78bfa','#fbbf24','#f87171','#38bdf8']
export function Avatar({ name = '', size = 32 }) {
  const i = name.charCodeAt(0) % colors.length
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: colors[i], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 700, fontSize: size * 0.38, color: '#fff' }}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  )
}

// ─── Progress ────────────────────────────────────────────────
export function ProgressBar({ value = 0, color = 'blue' }) {
  const c = value >= 75 ? 'green' : value >= 60 ? 'blue' : value >= 40 ? 'yellow' : 'red'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="progress" style={{ flex: 1 }}>
        <div className={`progress-bar ${color || c}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
      <span style={{ fontSize: '0.75rem', color: 'var(--text2)', width: 32, textAlign: 'right' }}>{value}%</span>
    </div>
  )
}

// ─── Stat Card ───────────────────────────────────────────────
export function StatCard({ icon, label, value, sub, color = 'blue' }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

// ─── Table action buttons ─────────────────────────────────────
export function ActionButtons({ onEdit, onDelete, onView, extraActions = [] }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {onView && <button className="btn btn-secondary btn-sm btn-icon" onClick={onView} title="Detail"><Eye size={13}/></button>}
      {onEdit && <button className="btn btn-secondary btn-sm" onClick={onEdit}>Edit</button>}
      {extraActions.map((a, i) => <button key={i} className={`btn ${a.className || 'btn-secondary'} btn-sm`} onClick={a.onClick}>{a.label}</button>)}
      {onDelete && <button className="btn btn-danger btn-sm" onClick={onDelete}>Hapus</button>}
    </div>
  )
}
