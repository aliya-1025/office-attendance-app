import { X, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import './ui.css'

export function Button({ children, variant='primary', size='md', fullWidth, disabled, loading, icon:Icon, ...props }) {
  const cls = ['oa-btn',`oa-btn-${variant}`,`oa-btn-${size}`,fullWidth?'oa-btn-full':''].filter(Boolean).join(' ')
  return (
    <button className={cls} disabled={disabled||loading} {...props}>
      {loading ? <span className="spinner"/> : Icon ? <Icon size={15}/> : null}
      {children}
    </button>
  )
}

export function Card({ children, className='', hover=false, ...props }) {
  return <div className={`oa-card ${hover?'oa-card-hover':''} ${className}`} {...props}>{children}</div>
}

export function Badge({ children, tone='neutral', dot=false }) {
  return <span className={`oa-badge oa-badge-${tone}`}>{dot&&<span className="oa-badge-dot"/>}{children}</span>
}

export function Input({ label, icon:Icon, error, hint, type='text', ...props }) {
  const [show, setShow] = useState(false)
  const isPwd = type==='password'
  return (
    <div className="oa-field">
      {label && <label className="oa-label">{label}</label>}
      <div className="oa-input-wrap">
        {Icon && <Icon size={16} className="oa-input-icon"/>}
        <input type={isPwd?(show?'text':'password'):type} className={`oa-input ${Icon?'has-icon':''} ${isPwd?'has-suffix':''} ${error?'oa-input-err':''}`} {...props}/>
        {isPwd && <button type="button" className="oa-input-eye" onClick={()=>setShow(v=>!v)} tabIndex={-1}>{show?<EyeOff size={15}/>:<Eye size={15}/>}</button>}
      </div>
      {error && <span className="oa-field-error">{error}</span>}
      {hint && !error && <span className="oa-field-hint">{hint}</span>}
    </div>
  )
}

export function Select({ label, error, children, ...props }) {
  return (
    <div className="oa-field">
      {label && <label className="oa-label">{label}</label>}
      <select className={`oa-select ${error?'oa-input-err':''}`} {...props}>{children}</select>
      {error && <span className="oa-field-error">{error}</span>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, width=480 }) {
  if (!open) return null
  return (
    <div className="oa-backdrop" onClick={onClose}>
      <div className="oa-modal" style={{maxWidth:width}} onClick={e=>e.stopPropagation()}>
        <div className="oa-modal-header">
          <h2>{title}</h2>
          <button className="oa-modal-close" onClick={onClose}><X size={17}/></button>
        </div>
        <div className="oa-modal-body">{children}</div>
      </div>
    </div>
  )
}

export function Alert({ tone='info', children }) {
  return <div className={`oa-alert oa-alert-${tone}`}>{children}</div>
}

export function StatCard({ title, value, icon:Icon, color='yellow', subtitle }) {
  return (
    <div className={`oa-stat oa-stat-${color} oa-card oa-card-hover fade-up`}>
      <div className={`oa-stat-icon oa-si-${color}`}><Icon size={20}/></div>
      <div className="oa-stat-val">{value}</div>
      <div className="oa-stat-title">{title}</div>
      {subtitle && <div className="oa-stat-sub">{subtitle}</div>}
    </div>
  )
}

export function EmptyState({ icon:Icon, title, description, action }) {
  return (
    <div className="oa-empty">
      {Icon && <div className="oa-empty-icon"><Icon size={40} strokeWidth={1.2}/></div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export function Skeleton({ h=20, w='100%', r=8, mb=0 }) {
  return <div className="skeleton" style={{height:h, width:w, borderRadius:r, marginBottom:mb}}/>
}
