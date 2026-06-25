import { useState, useEffect } from 'react'
import { Wifi, Lock, Info } from 'lucide-react'
import AppShell from '../components/layout/AppShell'
import { Card, Input, Button, Alert } from '../components/ui/index'
import { api } from '../utils/api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import './SettingsPage.css'

export default function SettingsPage() {
  const { user } = useAuth(); const { toast } = useToast()
  const [info, setInfo] = useState(null)
  const [pwd, setPwd] = useState({current:'',next:'',confirm:''})
  const [pwdErr, setPwdErr] = useState(''); const [pwdLoad, setPwdLoad] = useState(false)

  useEffect(() => { api.config().then(setInfo).catch(()=>{}) }, [])

  async function handlePwd(e) {
    e.preventDefault(); setPwdErr('')
    if (pwd.next!==pwd.confirm) { setPwdErr('New passwords do not match.'); return }
    if (pwd.next.length<6) { setPwdErr('Minimum 6 characters.'); return }
    setPwdLoad(true)
    try { await api.changePassword(pwd.current, pwd.next); toast({type:'success',message:'Password updated!'}); setPwd({current:'',next:'',confirm:''}) }
    catch(e) { setPwdErr(e.message) }
    finally { setPwdLoad(false) }
  }

  const Shell = user?.role==='admin' ? ({children,...p})=><AppShell {...p}>{children}</AppShell> : ({children})=>(
    <div className="set-screen">
      <header className="ci-header"><div className="ci-header-brand">🏢 <span>Settings</span></div></header>
      <div className="set-content">{children}</div>
    </div>
  )

  const content = (
    <div className="settings-page fade-up">
      {/* WiFi info */}
      <Card className="set-card">
        <div className="set-hdr"><div className="set-icon yellow"><Wifi size={18}/></div><div><h3>WiFi Verification</h3><p>Office network settings for attendance</p></div></div>
        {info ? (
          <div className="set-grid">
            <div className="set-item"><span>Status</span><strong>{info.wifi_check_enabled ? '✅ Enabled' : '⚠️ Disabled'}</strong></div>
            <div className="set-item"><span>Office WiFi Prefix</span><strong>{info.office_wifi_prefix || '—'}</strong></div>
            <div className="set-item"><span>Company</span><strong>{info.company_name}</strong></div>
          </div>
        ) : <p style={{color:'var(--text-3)',fontSize:13}}>Loading…</p>}
        <p className="set-tip">To change WiFi settings, update environment variables on your backend server (Render dashboard → Environment tab).</p>
      </Card>

      {/* Change password */}
      <Card className="set-card">
        <div className="set-hdr"><div className="set-icon green"><Lock size={18}/></div><div><h3>Change Password</h3><p>Update your login password</p></div></div>
        <form onSubmit={handlePwd} className="set-form">
          {pwdErr && <Alert tone="error">{pwdErr}</Alert>}
          <Input label="Current Password" type="password" value={pwd.current} onChange={e=>setPwd(p=>({...p,current:e.target.value}))} required/>
          <Input label="New Password" type="password" value={pwd.next} onChange={e=>setPwd(p=>({...p,next:e.target.value}))} hint="Min 6 characters." required/>
          <Input label="Confirm New Password" type="password" value={pwd.confirm} onChange={e=>setPwd(p=>({...p,confirm:e.target.value}))} required/>
          <Button type="submit" loading={pwdLoad}>Update Password</Button>
        </form>
      </Card>

      {/* About */}
      <Card className="set-card">
        <div className="set-hdr"><div className="set-icon orange"><Info size={18}/></div><div><h3>About</h3><p>App information</p></div></div>
        <div className="set-grid">
          <div className="set-item"><span>App</span><strong>Office Attendance</strong></div>
          <div className="set-item"><span>Version</span><strong>1.0.0</strong></div>
          <div className="set-item"><span>Role</span><strong>{user?.role==='admin'?'Administrator':'Staff'}</strong></div>
          <div className="set-item"><span>Email</span><strong>{user?.email}</strong></div>
        </div>
      </Card>
    </div>
  )

  return user?.role==='admin'
    ? <AppShell title="Settings" subtitle="App configuration">{content}</AppShell>
    : (
      <div className="set-screen">
        <header className="ci-header"><div className="ci-header-brand">🏢 <span>Profile & Settings</span></div></header>
        <div className="set-content">{content}</div>
      </div>
    )
}
