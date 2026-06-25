import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Input, Alert } from '../components/ui/index'
import './LoginPage.css'

export default function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const u = await login(email.trim(), password, remember)
      toast({ type:'success', message:'Welcome back!' })
      navigate(u.role==='admin' ? '/admin' : '/', { replace:true })
    } catch(err) {
      setError(err.message || 'Something went wrong.')
    } finally { setLoading(false) }
  }

  return (
    <div className="login-page">
      <div className="login-blob login-blob-1"/>
      <div className="login-blob login-blob-2"/>

      <div className="login-card fade-up">
        {/* Brand mark */}
        <div className="login-brand">
          <div className="login-icon">🏢</div>
          <h1>Office Attendance</h1>
          <p>Sign in to manage your attendance</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <Alert tone="error">{error}</Alert>}

          <Input label="Email Address" type="email" icon={Mail}
            value={email} onChange={e=>setEmail(e.target.value)}
            placeholder="you@office.com" required autoFocus autoComplete="username"/>

          <Input label="Password" type="password" icon={Lock}
            value={password} onChange={e=>setPassword(e.target.value)}
            placeholder="Enter your password" required autoComplete="current-password"/>

          <label className="login-remember">
            <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>
            <span>Keep me signed in</span>
          </label>

          <button type="submit" className="btn-grad login-btn" disabled={loading}>
            {loading ? <><span className="spinner"/> Signing in…</> : 'Sign In →'}
          </button>
        </form>

        <p className="login-footer">
          🔒 Check-in requires office WiFi connection
        </p>
      </div>
    </div>
  )
}
