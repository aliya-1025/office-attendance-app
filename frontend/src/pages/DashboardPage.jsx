import { useState, useEffect } from 'react'
import { Users, UserCheck, Coffee, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { api } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { useLiveClock } from '../hooks/useLiveClock'
import AppShell from '../components/layout/AppShell'
import { StatCard, Card, Badge, Skeleton } from '../components/ui/index'
import './DashboardPage.css'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const PIE_COLORS = ['#BFD730','#8BC34A','#FF8F00','#9E9E9E']

export default function DashboardPage() {
  const { user } = useAuth()
  const { greeting, emoji, dateStr } = useLiveClock()
  const [today, setToday] = useState([])
  const [staff, setStaff] = useState([])
  const [monthly, setMonthly] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [t, s] = await Promise.all([api.todayAll(), api.listStaff()])
        setToday(t); setStaff(s)
        const now = new Date()
        const months = []
        for (let i=5;i>=0;i--) {
          const d = new Date(now.getFullYear(), now.getMonth()-i, 1)
          const recs = await api.monthly(d.getFullYear(), d.getMonth()+1)
          months.push({ month:MONTHS[d.getMonth()], present:recs.filter(r=>r.status==='Present').length, hours:Math.round(recs.reduce((s,r)=>s+(r.total_hours||0),0)) })
        }
        setMonthly(months)
      } catch(e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const present = today.filter(r=>r.status==='Present').length
  const onBreak = today.filter(r=>r.status==='On Break').length
  const checkedOut = today.filter(r=>r.check_out_time).length
  const totalStaff = staff.filter(s=>s.is_active).length
  const pieData = [{name:'Present',value:present},{name:'On Break',value:onBreak},{name:'Checked Out',value:checkedOut},{name:'Absent',value:Math.max(0,totalStaff-present-onBreak)}]

  function formatTime(iso) { if(!iso) return '—'; const d=new Date(iso.endsWith('Z')?iso:iso+'Z'); return d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}); }

  return (
    <AppShell title="Dashboard" subtitle={dateStr}>
      <div className="dashboard">
        <div className="dash-banner fade-up">
          <div>
            <h2>{emoji} {greeting}, {user?.fullName?.split(' ')[0]}!</h2>
            <p>Here's your office attendance overview for today.</p>
          </div>
          <div className="dash-date">{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div>
        </div>

        <div className="dash-stats">
          {loading ? Array(4).fill(0).map((_,i) => <div key={i} className="oa-card" style={{padding:20}}><Skeleton h={24} w={60} mb={8}/><Skeleton h={36} w={80} mb={8}/><Skeleton h={14} w={100}/></div>)
          : <>
            <StatCard title="Active Staff" value={totalStaff} icon={Users} color="yellow"/>
            <StatCard title="Present Today" value={present} icon={UserCheck} color="green" subtitle={`${totalStaff?Math.round(present/totalStaff*100):0}% attendance`}/>
            <StatCard title="On Break" value={onBreak} icon={Coffee} color="orange"/>
            <StatCard title="Checked Out" value={checkedOut} icon={Clock} color="red"/>
          </>}
        </div>

        <div className="dash-charts">
          <Card className="chart-card fade-up stagger-2">
            <div className="chart-hdr"><h3>Monthly Attendance</h3><p>Last 6 months</p></div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly} barSize={28}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:12,fill:'var(--text-3)'}}/>
                <YAxis hide/>
                <Tooltip contentStyle={{borderRadius:10,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)',fontSize:13}}/>
                <Bar dataKey="present" fill="url(#yg)" radius={[6,6,0,0]} name="Days Present"/>
                <defs><linearGradient id="yg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D4E157"/><stop offset="100%" stopColor="#8BC34A"/></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="chart-card chart-sm fade-up stagger-3">
            <div className="chart-hdr"><h3>Today's Status</h3></div>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {pieData.map((_,i) => <Cell key={i} fill={PIE_COLORS[i]}/>)}
                </Pie>
                <Tooltip contentStyle={{borderRadius:10,border:'none',fontSize:13}}/>
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {pieData.map((d,i) => <div key={d.name} className="pie-item"><span style={{background:PIE_COLORS[i]}}/><span>{d.name}: <b>{d.value}</b></span></div>)}
            </div>
          </Card>
        </div>

        {/* Today table */}
        <Card className="fade-up stagger-4">
          <div className="tbl-hdr">
            <div><h3>Today's Attendance</h3><p>{today.length} records</p></div>
            <Badge tone="yellow" dot>{present} Present</Badge>
          </div>
          <div className="oa-table-wrap">
            <table className="oa-table">
              <thead><tr><th>Name</th><th>Check In</th><th>Check Out</th><th>Break</th><th>Hours</th><th>WiFi</th><th>Status</th></tr></thead>
              <tbody>
                {today.map(r => (
                  <tr key={r.id}>
                    <td><div className="oa-staff-cell"><div className="oa-staff-avatar">{r.staff_name[0]}</div><span>{r.staff_name}</span></div></td>
                    <td>{formatTime(r.check_in_time)}</td>
                    <td>{formatTime(r.check_out_time)}</td>
                    <td>{r.break_minutes ? `${Math.round(r.break_minutes)} min` : '—'}</td>
                    <td>{r.total_hours!=null?`${r.total_hours.toFixed(2)}h`:'—'}</td>
                    <td><Badge tone={r.wifi_verified?'success':'error'}>{r.wifi_verified?'Yes':'No'}</Badge></td>
                    <td><Badge tone={r.status==='Present'?'success':r.status==='On Break'?'orange':r.status==='Incomplete'?'warn':'neutral'} dot>{r.status}</Badge></td>
                  </tr>
                ))}
                {today.length===0 && <tr><td colSpan={7} style={{textAlign:'center',padding:40,color:'var(--text-3)'}}>No check-ins yet today</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
