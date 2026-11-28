import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { atLeast } from './lib/supabase.js'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Pending from './pages/Pending.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Logs from './pages/Logs.jsx'
import LogNew from './pages/LogNew.jsx'
import Docs from './pages/Docs.jsx'
import Members from './pages/Members.jsx'

function Splash() {
  return <div className="center-screen muted">Đang tải…</div>
}

function Guard({ min, children }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <Splash />
  if (!session) return <Navigate to="/login" replace />
  if (!profile) return <Splash />
  if (profile.status !== 'approved') return <Navigate to="/cho-duyet" replace />
  if (min && !atLeast(profile, min)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { session, loading } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={!loading && session ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/dang-ky" element={!loading && session ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/cho-duyet" element={<Pending />} />
      <Route
        element={
          <Guard>
            <Layout />
          </Guard>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="nhat-ky" element={<Logs />} />
        <Route
          path="nhat-ky/moi"
          element={
            <Guard min="moderator">
              <LogNew />
            </Guard>
          }
        />
        <Route path="luat" element={<Docs kind="rule" />} />
        <Route path="mau-tra-loi" element={<Docs kind="reply" />} />
        <Route
          path="thanh-vien"
          element={
            <Guard min="admin">
              <Members />
            </Guard>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
