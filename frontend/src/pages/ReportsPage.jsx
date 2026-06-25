import { useState, useEffect } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Download, TrendingUp, Clock, Users } from 'lucide-react'
import { api } from '../utils/api'
import { useToast } from '../context/ToastContext'
import AppShell from '../components/layout/AppShell'
import { Card, Select, Button, Skeleton } from '../components/ui/index'
import './ReportsPage.css'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function ReportsPage() {
  const { toast } = useToast()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState([])
  const [staff, setStaff] = useState([])
  const yearOpts=[]; for(let y=now.getFullYear();y>=now.getFullYear()-3;y--) yearOpts.push(y)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const s = await api.listStaff(); setStaff(s)
        const months = []
        for(let m=1;m<=12;m++) {
          const recs = await api.monthly(year,m)
          months.push({ month:MONTHS[m-1], present:recs.filter(r=>r.status==='Present').length, hours:Math.round(recs.reduce((s,r)=>s+(r.total_hours||0),0)*10)/10, break:Math.round(recs.reduce((s,r)=>s+(r.break_minutes||0),0)) })
        }
        setData(months)
      } catch(e) { toast({type:'error',message:'Could not load report data.'}) }
      finally { setLoading(false) }
    }
    load()
  }, [year, toast])

  const totalPresent = data.reduce((s,m)=>s+m.present,0)
  const totalHours = data.reduce((s,m)=>s+m.hours,0)

  return (
    <AppShell title="Reports" subtitle="Attendance analytics">
      <div className="reports-page fade-up">
        <div className="rep-controls">
          <Select label="Year" value={year} onChange={e=>setYear(Number(e.target.value))}>
            {yearOpts.map(y=><option key={y} value={y}>{y}</option>)}
          </Select>
          <Button icon={Download} variant="secondary" onClick={()=>toast({type:'info',message:'PDF export coming soon!'})}>Export PDF</Button>
        </div>

        <div className="rep-summary">
          <Card className="rep-stat"><div className="rep-si yellow"><TrendingUp size={20}/></div><div className="rep-val grad-text">{totalPresent}</div><div className="rep-lbl">Total Check-ins {year}</div></Card>
          <Card className="rep-stat"><div className="rep-si green"><Clock size={20}/></div><div className="rep-val grad-text">{totalHours.toFixed(0)}h</div><div className="rep-lbl">Total Work Hours</div></Card>
          <Card className="rep-stat"><div className="rep-si orange"><Users size={20}/></div><div className="rep-val grad-text">{staff.filter(s=>s.is_active).length}</div><div className="rep-lbl">Active Staff</div></Card>
        </div>

        <Card className="rep-chart-card">
          <div className="rep-chart-hdr"><h3>Monthly Attendance</h3><p>Days present per month in {year}</p></div>
          {loading ? <Skeleton h={280}/> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data} barSize={22}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:12,fill:'var(--text-3)'}}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize:12,fill:'var(--text-3)'}}/>
                <Tooltip contentStyle={{borderRadius:10,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)',fontSize:13}}/>
                <Legend wrapperStyle={{fontSize:13,paddingTop:16}}/>
                <Bar dataKey="present" name="Days Present" fill="url(#ygr)" radius={[5,5,0,0]}/>
                <defs><linearGradient id="ygr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D4E157"/><stop offset="100%" stopColor="#8BC34A"/></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="rep-chart-card">
          <div className="rep-chart-hdr"><h3>Working Hours Trend</h3><p>Total hours per month</p></div>
          {loading ? <Skeleton h={240}/> : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:12,fill:'var(--text-3)'}}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize:12,fill:'var(--text-3)'}}/>
                <Tooltip contentStyle={{borderRadius:10,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)',fontSize:13}}/>
                <Line type="monotone" dataKey="hours" name="Hours" stroke="#BFD730" strokeWidth={2.5} dot={{fill:'#BFD730',r:4}} activeDot={{r:6}}/>
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </AppShell>
  )
}
