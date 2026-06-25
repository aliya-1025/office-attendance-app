import { useState, useEffect, useCallback } from 'react'
import { Search, Download, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '../utils/api'
import { useToast } from '../context/ToastContext'
import AppShell from '../components/layout/AppShell'
import { Card, Badge, Button, Select, Skeleton, EmptyState } from '../components/ui/index'
import './AttendancePage.css'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const PAGE = 10

function fmtTime(iso) { if(!iso) return '—'; const d=new Date(iso.endsWith('Z')?iso:iso+'Z'); return d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}) }
function fmtDate(s) { if(!s) return '—'; const d=new Date(s+'T00:00:00'); return d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) }

function exportCSV(records) {
  const h = ['Name','Date','Check In','Check Out','Break (min)','Hours','WiFi','Status']
  const rows = records.map(r=>[r.staff_name,r.date,fmtTime(r.check_in_time),fmtTime(r.check_out_time),r.break_minutes?Math.round(r.break_minutes):'—',r.total_hours!=null?r.total_hours.toFixed(2):'—',r.wifi_verified?'Yes':'No',r.status])
  const csv=[h,...rows].map(r=>r.join(',')).join('\n')
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
  a.download=`attendance-${new Date().toISOString().split('T')[0]}.csv`; a.click()
}

export default function AttendancePage() {
  const { toast } = useToast()
  const now = new Date()
  const [view, setView] = useState('today')
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth()+1)
  const [q, setQ] = useState(''); const [status, setStatus] = useState('')
  const [records, setRecords] = useState([]); const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [sortKey, setSortKey] = useState('date'); const [sortDir, setSortDir] = useState('desc')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      let data
      if (view==='today') data = await api.todayAll()
      else if (view==='monthly') data = await api.monthly(year, month)
      else data = await api.search({q:q||undefined, status:status||undefined})
      setRecords(data||[]); setPage(1)
    } catch(e) { toast({type:'error',message:e.message}) }
    finally { setLoading(false) }
  }, [view, year, month, q, status, toast])

  useEffect(() => { load() }, [load])

  function toggleSort(k) { if(sortKey===k) setSortDir(d=>d==='asc'?'desc':'asc'); else{setSortKey(k);setSortDir('asc')} }

  const sorted = [...records].sort((a,b) => {
    let av=a[sortKey]||'', bv=b[sortKey]||''
    if(typeof av==='number') return sortDir==='asc'?av-bv:bv-av
    return sortDir==='asc'?String(av).localeCompare(String(bv)):String(bv).localeCompare(String(av))
  })
  const total=sorted.length, totalPages=Math.ceil(total/PAGE)
  const paged=sorted.slice((page-1)*PAGE, page*PAGE)
  const yearOpts=[]; for(let y=now.getFullYear();y>=now.getFullYear()-3;y--) yearOpts.push(y)

  return (
    <AppShell title="Attendance" subtitle="Track and manage all staff attendance">
      <div className="att-page fade-up">
        {/* Tabs */}
        <div className="att-tabs">
          {['today','monthly','search'].map(v=>(
            <button key={v} className={`att-tab ${view===v?'att-tab-active':''}`} onClick={()=>setView(v)}>
              {v==='today'?"Today's Records":v==='monthly'?'Monthly View':'Search'}
            </button>
          ))}
        </div>

        {/* Filters */}
        <Card className="att-filters">
          {view==='monthly' && <>
            <Select value={month} onChange={e=>setMonth(Number(e.target.value))}>
              {MONTHS.map((m,i)=><option key={m} value={i+1}>{m}</option>)}
            </Select>
            <Select value={year} onChange={e=>setYear(Number(e.target.value))}>
              {yearOpts.map(y=><option key={y} value={y}>{y}</option>)}
            </Select>
          </>}
          {view==='search' && (
            <div className="att-search-wrap">
              <Search size={15} className="att-si"/>
              <input className="att-search" placeholder="Search by name or employee code…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/>
            </div>
          )}
          {view!=='today' && <Select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="Present">Present</option><option value="Absent">Absent</option><option value="Incomplete">Incomplete</option><option value="On Break">On Break</option></Select>}
          <Button icon={RefreshCw} variant="secondary" onClick={load}>Refresh</Button>
          <Button icon={Download} variant="secondary" onClick={()=>{exportCSV(records);toast({type:'success',message:'CSV exported!'})}}>Export</Button>
        </Card>

        {/* Table */}
        <Card>
          <div className="att-tbl-hdr"><p>{total} record{total!==1?'s':''}</p></div>
          {loading ? <div style={{padding:20}}>{Array(5).fill(0).map((_,i)=><div key={i} style={{marginBottom:12}}><Skeleton h={40}/></div>)}</div>
          : paged.length===0 ? <EmptyState icon={Search} title="No records found" description="Try different filters."/>
          : (
            <div className="oa-table-wrap">
              <table className="oa-table">
                <thead>
                  <tr>
                    {[['staff_name','Name'],['date','Date'],['check_in_time','Check In'],['check_out_time','Check Out'],['break_minutes','Break'],['total_hours','Hours'],['wifi_verified','WiFi'],['status','Status']].map(([k,l])=>(
                      <th key={k} onClick={()=>toggleSort(k)} style={{cursor:'pointer'}}>
                        {l}{sortKey===k&&(sortDir==='asc'?' ↑':' ↓')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.map(r=>(
                    <tr key={r.id}>
                      <td><div className="oa-staff-cell"><div className="oa-staff-avatar">{r.staff_name[0]}</div><span>{r.staff_name}</span></div></td>
                      <td>{fmtDate(r.date)}</td>
                      <td>{fmtTime(r.check_in_time)}</td>
                      <td>{fmtTime(r.check_out_time)}</td>
                      <td>{r.break_minutes?`${Math.round(r.break_minutes)} min`:'—'}</td>
                      <td><strong>{r.total_hours!=null?`${r.total_hours.toFixed(2)}h`:'—'}</strong></td>
                      <td><Badge tone={r.wifi_verified?'success':'error'}>{r.wifi_verified?'Yes':'No'}</Badge></td>
                      <td><Badge tone={r.status==='Present'?'success':r.status==='On Break'?'orange':r.status==='Incomplete'?'warn':'neutral'} dot>{r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {totalPages>1 && (
            <div className="att-pagination">
              <span>{(page-1)*PAGE+1}–{Math.min(page*PAGE,total)} of {total}</span>
              <div className="att-page-btns">
                <button className="att-pg-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={16}/></button>
                {Array.from({length:Math.min(totalPages,5)},(_,i)=>i+1).map(p=>(
                  <button key={p} className={`att-pg-btn ${page===p?'att-pg-active':''}`} onClick={()=>setPage(p)}>{p}</button>
                ))}
                <button className="att-pg-btn" disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={16}/></button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  )
}
