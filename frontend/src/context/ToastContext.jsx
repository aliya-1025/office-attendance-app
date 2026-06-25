import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import './toast.css'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const id = useRef(0)
  const toast = useCallback(({ type='info', message, duration=4000 }) => {
    const tid = ++id.current
    setToasts(p => [...p, {id:tid, type, message}])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== tid)), duration)
  }, [])
  const dismiss = (tid) => setToasts(p => p.filter(t => t.id !== tid))
  return (
    <ToastContext.Provider value={{toast}}>
      {children}
      <div className="toast-wrap">
        {toasts.map(t => {
          const Icon = t.type==='success' ? CheckCircle : t.type==='error' ? XCircle : Info
          return (
            <div key={t.id} className={`toast toast-${t.type}`}>
              <Icon size={17} className="toast-icon" />
              <span>{t.message}</span>
              <button onClick={() => dismiss(t.id)}><X size={14}/></button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
export const useToast = () => useContext(ToastContext)
