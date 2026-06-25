import { useState, useEffect, useCallback } from 'react'
import { Wifi, WifiOff, LogIn, Coffee, RotateCcw, LogOut, CheckCircle } from 'lucide-react'
import { api } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLiveClock } from '../hooks/useLiveClock'
import { Badge, Card } from '../components/ui/index'
import './CheckInPage.css'

function formatTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso.endsWith('Z') ? iso : iso+'Z')
  return d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})
}

export default function CheckInPage() {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const { timeStr, dateStr, greeting, emoji } = useLiveClock()
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const loadStatus = useCallback(async () => {
    try { setStatus(await api.todayStatus()) }
    catch(err) { toast({type:'error',message:err.message}) }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { loadStatus() }, [loadStatus])

  async function doAction(fn, label) {
    setBusy(true)
    try {
      const r = await fn()
      if (r.success) { toast({type:'success',message:r.message}); await loadStatus() }
      else toast({type:'error', message:r.message})
    } catch(err) { toast({type:'error',message:err.message}) }
    finally { setBusy(false) }
  }

  const att = status?.attendance
  const hasIn = status?.has_checked_in
  const hasOut = status?.has_checked_out
  const onBreak = status?.on_break

  return (
    <div className="ci-screen">
      {/* Header */}
      <header className="ci-header">
        <div className="ci-header-brand">🏢 <span>Office Attendance</span></div>
        <button className="ci-logout" onClick={logout}>Sign out</button>
      </header>

      <main className="ci-main">
        {/* Greeting */}
        <div className="ci-greeting fade-up">
          <h2>{emoji} {greeting}, {user?.fullName?.split(' ')[0]}!</h2>
          <p>{dateStr}</p>
        </div>

        {/* Live clock */}
        <div className="ci-clock fade-up stagger-1">{timeStr}</div>

        {/* WiFi status hint */}
        <div className={`ci-wifi-badge fade-up stagger-2`}>
          <Wifi size={14}/>
          <span>WiFi verification active — connect to office WiFi to check in</span>
        </div>

        {/* Action buttons */}
        {!loading && (
          <div className="ci-actions fade-up stagger-3">
            {/* Check In */}
            {!hasIn && (
              <button className="ci-action-btn ci-btn-in" onClick={() => doAction(api.checkIn,'Check In')} disabled={busy}>
                <LogIn size={28}/>
                <span>Check In</span>
              </button>
            )}

            {/* Break Start */}
            {hasIn && !hasOut && !onBreak && (
              <button className="ci-action-btn ci-btn-break" onClick={() => doAction(api.breakStart,'Break')} disabled={busy}>
                <Coffee size={28}/>
                <span>Start Break</span>
              </button>
            )}

            {/* Break End */}
            {onBreak && (
              <button className="ci-action-btn ci-btn-break-end" onClick={() => doAction(api.breakEnd,'Break End')} disabled={busy}>
                <RotateCcw size={28}/>
                <span>End Break</span>
              </button>
            )}

            {/* Check Out */}
            {hasIn && !hasOut && !onBreak && (
              <button className="ci-action-btn ci-btn-out" onClick={() => doAction(api.checkOut,'Check Out')} disabled={busy}>
                <LogOut size={28}/>
                <span>Check Out</span>
              </button>
            )}

            {/* Done state */}
            {hasOut && (
              <div className="ci-done">
                <CheckCircle size={48} strokeWidth={1.5}/>
                <span>Done for today!</span>
              </div>
            )}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="ci-actions fade-up stagger-3">
            <div className="ci-loading">
              <span className="spinner spinner-yellow"/>
              <span>Loading your status…</span>
            </div>
          </div>
        )}

        {/* Today summary */}
        <Card className="ci-summary fade-up stagger-4">
          <div className="ci-summary-title">Today's Summary</div>
          <div className="ci-summary-grid">
            <div className="ci-item"><span>Check In</span><strong>{formatTime(att?.check_in_time)}</strong></div>
            <div className="ci-item"><span>Check Out</span><strong>{formatTime(att?.check_out_time)}</strong></div>
            <div className="ci-item"><span>Break</span><strong>{att?.break_minutes ? `${Math.round(att.break_minutes)} min` : '—'}</strong></div>
            <div className="ci-item">
              <span>Status</span>
              {att ? <Badge tone={att.status==='Present'?'success':att.status==='On Break'?'orange':att.status==='Incomplete'?'warn':'neutral'} dot>{att.status}</Badge>
                   : <Badge tone="neutral">Not checked in</Badge>}
            </div>
            <div className="ci-item"><span>Hours</span><strong>{att?.total_hours!=null?`${att.total_hours.toFixed(2)}h`:'—'}</strong></div>
            <div className="ci-item">
              <span>WiFi Verified</span>
              <Badge tone={att?.wifi_verified?'success':'error'}>{att?.wifi_verified?'Yes':'No'}</Badge>
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}
