import { Bell, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLiveClock } from '../../hooks/useLiveClock'
import Sidebar from './Sidebar'
import './Layout.css'

export function Topbar({ title, subtitle }) {
  const { user } = useAuth()
  const { timeStr } = useLiveClock()
  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="topbar-title">{title}</h1>
        {subtitle && <p className="topbar-sub">{subtitle}</p>}
      </div>
      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={14} className="topbar-search-icon"/>
          <input className="topbar-search-input" placeholder="Search…"/>
        </div>
        <div className="topbar-clock">{timeStr}</div>
        <button className="topbar-icon-btn"><Bell size={18}/></button>
        <div className="topbar-avatar">{(user?.fullName||'U')[0].toUpperCase()}</div>
      </div>
    </header>
  )
}

export default function AppShell({ children, title, subtitle }) {
  return (
    <div className="app-shell">
      <Sidebar/>
      <div className="app-main">
        <Topbar title={title} subtitle={subtitle}/>
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
