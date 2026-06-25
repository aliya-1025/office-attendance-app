import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CalendarCheck, Users, BarChart3, Settings, LogOut, ChevronLeft, ChevronRight, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Sidebar.css'

const ADMIN_NAV = [
  { to:'/admin',            label:'Dashboard',  icon:LayoutDashboard, end:true },
  { to:'/admin/attendance', label:'Attendance', icon:CalendarCheck },
  { to:'/admin/staff',      label:'Staff',      icon:Users },
  { to:'/admin/reports',    label:'Reports',    icon:BarChart3 },
  { to:'/admin/settings',   label:'Settings',   icon:Settings },
]
const STAFF_NAV = [
  { to:'/',         label:'Check In',   icon:CalendarCheck, end:true },
  { to:'/history',  label:'My History', icon:BarChart3 },
  { to:'/profile',  label:'Profile',    icon:Settings },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const nav = user?.role === 'admin' ? ADMIN_NAV : STAFF_NAV

  function handleLogout() { logout(); navigate('/login', { replace:true }) }

  return (
    <>
      <button className="sb-mobile-btn" onClick={() => setMobileOpen(o => !o)}><Menu size={22}/></button>
      {mobileOpen && <div className="sb-backdrop" onClick={() => setMobileOpen(false)}/>}
      <div className={`sb-wrapper ${mobileOpen ? 'sb-mobile-open' : ''}`} style={{width: collapsed ? 'var(--sidebar-cw)' : 'var(--sidebar-w)'}}>
        <aside className={`sb ${collapsed ? 'sb-collapsed' : ''}`}>
          {/* Brand */}
          <div className="sb-brand">
            <div className="sb-brand-icon">🏢</div>
            {!collapsed && <span className="sb-brand-name">Office</span>}
          </div>

          {/* Collapse btn */}
          <button className="sb-collapse-btn" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? <ChevronRight size={15}/> : <ChevronLeft size={15}/>}
          </button>

          {/* Nav */}
          <nav className="sb-nav">
            {nav.map(({to, label, icon:Icon, end}) => (
              <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)}
                className={({isActive}) => `sb-item ${isActive ? 'sb-active' : ''}`}>
                <Icon size={19} className="sb-icon"/>
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="sb-footer">
            {!collapsed && (
              <div className="sb-user">
                <div className="sb-avatar">{(user?.fullName||'U')[0].toUpperCase()}</div>
                <div>
                  <div className="sb-user-name">{user?.fullName}</div>
                  <div className="sb-user-role">{user?.role === 'admin' ? 'Administrator' : 'Staff'}</div>
                </div>
              </div>
            )}
            <button className="sb-logout" onClick={handleLogout} title="Sign out">
              <LogOut size={17}/>
              {!collapsed && <span>Sign out</span>}
            </button>
          </div>
        </aside>
      </div>
    </>
  )
}
