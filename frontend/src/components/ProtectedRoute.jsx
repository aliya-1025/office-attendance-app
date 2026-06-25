import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children, requireRole }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)'}}>
      <div style={{textAlign:'center'}}>
        <span className="spinner spinner-yellow" style={{width:32,height:32,display:'block',margin:'0 auto 12px'}}/>
        <p style={{color:'var(--text-3)',fontSize:14}}>Loading…</p>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace/>
  if (requireRole && user.role!==requireRole) return <Navigate to={user.role==='admin'?'/admin':'/'} replace/>
  return children
}
