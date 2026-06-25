import { useState, useEffect, useCallback } from 'react'
import { BarChart2 } from 'lucide-react'
import { api } from '../utils/api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { Card, Badge, Select, EmptyState, Skeleton } from '../components/ui/index'
import './HistoryPage.css'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function fmtTime(iso) { if(!iso) return '—'; const d=new Date(iso.endsWith('Z')?iso:iso+'Z'); return d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}) }
function fmtDate(s) { if(!s) return '—'; const d=new Date(s+'T00:00:00'); return d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}) }

export default function HistoryPage() {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth()+1)
  const [records, setRecords] = useState([]); const [loading, setLoading] = useState(true)
  const yearOpts=[]; for(let y=now.getFullYear();y>=now.getFullYear()-2;y--) yearOpts.push(y)

  const load = useCallback(async () => {
    setLoading(true)
    try { setRecords(await api.monthly(year,month)) }
    catch(e) { toast({type:'error',message:e.message}) }
    finally { setLoading(false) }
  }, [year, month, toast])

  useEffect(() => { load() }, [load])

  const presentDays = records.filter(r=>r.status==='Present').length
  const totalHours = records.reduce((s,r)=>s+(r.total_hours||0),0)
  const totalBreak = records.reduce((s,r)=>s+(r.break_minutes||0),0)

  return (
    <div className="hist-screen">
      <header className="ci-header">
        <div className="ci-header-brand">🏢 <span>My History</span></div>
        <button className="ci-logout" onClick={logout}>Sign out</button>
      </header>

      <div className="hist-content">
        <div className="hist-top fade-up">
          <div><h1>My Attendance</h1><p>{MONTHS[month-1]} {year}</p></div>
          <div className="hist-filters">
            <Select value={month} onChange={e=>setMonth(Number(e.target.value))}>
              {MONTHS.map((m,i)=><option key={m} value={i+1}>{m}</option>)}
            </Select>
            <Select value={year} onChange={e=>setYear(Number(e.target.value))}>
              {yearOpts.map(y=><option key={y} value={y}>{y}</option>)}
            </Select>
          </div>
        </div>

        <div className="hist-stats fade-up stagger-1">
          <Card className="hist-stat"><div className="hist-val grad-text">{presentDays}</div><div className="hist-lbl">Days Present</div></Card>
          <Card className="hist-stat"><div className="hist-val grad-text">{totalHours.toFixed(1)}h</div><div className="hist-lbl">Total Hours</div></Card>
          <Card className="hist-stat"><div className="hist-val grad-text">{Math.round(totalBreak)} min</div><div className="hist-lbl">Total Break</div></Card>
        </div>

        {loading ? <div>{Array(4).fill(0).map((_,i)=><div key={i} style={{marginBottom:10}}><Skeleton h={80}/></div>)}</div>
        : records.length===0 ? <Card><EmptyState icon={BarChart2} title="No records" description={`No attendance for ${MONTHS[month-1]} ${year}.`}/></Card>
        : (
          <div className="hist-list fade-up stagger-2">
            {records.map(r=>(
              <Card key={r.id} className="hist-row">
                <div className="hist-row-top">
                  <span className="hist-row-date">{fmtDate(r.date)}</span>
                  <Badge tone={r.status==='Present'?'success':r.status==='On Break'?'orange':r.status==='Incomplete'?'warn':'neutral'} dot>{r.status}</Badge>
                </div>
                <div className="hist-row-times">
                  <div className="hist-time"><span>In</span><strong>{fmtTime(r.check_in_time)}</strong></div>
                  <div className="hist-time"><span>Out</span><strong>{fmtTime(r.check_out_time)}</strong></div>
                  <div className="hist-time"><span>Break</span><strong>{r.break_minutes?`${Math.round(r.break_minutes)}m`:'—'}</strong></div>
                  <div className="hist-time"><span>Hours</span><strong>{r.total_hours!=null?`${r.total_hours.toFixed(2)}h`:'—'}</strong></div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
