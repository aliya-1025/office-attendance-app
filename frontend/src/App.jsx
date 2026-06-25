import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { ProtectedRoute } from './components/ProtectedRoute'

import LoginPage      from './pages/LoginPage'
import DashboardPage  from './pages/DashboardPage'
import AttendancePage from './pages/AttendancePage'
import StaffPage      from './pages/StaffPage'
import ReportsPage    from './pages/ReportsPage'
import SettingsPage   from './pages/SettingsPage'
import CheckInPage    from './pages/CheckInPage'
import HistoryPage    from './pages/HistoryPage'

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace/>
  return <Navigate to={user.role==='admin'?'/admin':'/'} replace/>
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage/>}/>

            {/* Admin */}
            <Route path="/admin"            element={<ProtectedRoute requireRole="admin"><DashboardPage/></ProtectedRoute>}/>
            <Route path="/admin/attendance" element={<ProtectedRoute requireRole="admin"><AttendancePage/></ProtectedRoute>}/>
            <Route path="/admin/staff"      element={<ProtectedRoute requireRole="admin"><StaffPage/></ProtectedRoute>}/>
            <Route path="/admin/reports"    element={<ProtectedRoute requireRole="admin"><ReportsPage/></ProtectedRoute>}/>
            <Route path="/admin/settings"   element={<ProtectedRoute requireRole="admin"><SettingsPage/></ProtectedRoute>}/>

            {/* Staff */}
            <Route path="/"        element={<ProtectedRoute requireRole="staff"><CheckInPage/></ProtectedRoute>}/>
            <Route path="/history" element={<ProtectedRoute requireRole="staff"><HistoryPage/></ProtectedRoute>}/>
            <Route path="/profile" element={<ProtectedRoute requireRole="staff"><SettingsPage/></ProtectedRoute>}/>

            <Route path="*" element={<RootRedirect/>}/>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
