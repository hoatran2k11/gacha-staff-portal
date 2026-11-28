import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { atLeast, ROLE_LABEL } from '../lib/supabase.js'

export default function Layout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const items = [
    { to: '/', label: '🏠 Tổng quan', end: true },
    { to: '/nhat-ky', label: '📝 Nhật ký xử phạt' },
    { to: '/luat', label: '📜 Luật Staff' },
    { to: '/mau-tra-loi', label: '💬 Mẫu trả lời' },
  ]
  if (atLeast(profile, 'admin')) items.push({ to: '/thanh-vien', label: '👥 Quản lý Staff' })

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="icon.svg" alt="" width="44" height="44" />
          <div>
            <strong>Staff Portal</strong>
            <span className="muted small">Gacha Life Community VN</span>
          </div>
        </div>
        <nav>
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => (isActive ? 'nav active' : 'nav')}>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <div>
            <strong>{profile.display_name}</strong>
            <span className="badge">{ROLE_LABEL[profile.role]}</span>
          </div>
          <button
            className="btn ghost"
            onClick={async () => {
              await signOut()
              navigate('/login')
            }}
          >
            Đăng xuất
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
