import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { STATUS_LABEL } from '../lib/supabase.js'

export default function Pending() {
  const { session, profile, loading, refreshProfile, signOut } = useAuth()
  if (loading) return <div className="center-screen muted">Đang tải…</div>
  if (!session) return <Navigate to="/login" replace />
  if (profile?.status === 'approved') return <Navigate to="/" replace />

  const status = profile?.status ?? 'pending'
  const text = {
    pending: 'Tài khoản của bạn đang chờ Admin duyệt. Hãy nhắn Admin trên Discord để được duyệt nhanh hơn.',
    rejected: 'Yêu cầu của bạn chưa được chấp nhận. Nếu cho rằng đây là nhầm lẫn, hãy liên hệ Admin.',
    suspended: 'Tài khoản đang bị tạm khóa. Hãy liên hệ Admin để biết thêm.',
  }[status]

  return (
    <div className="center-screen">
      <div className="card narrow">
        <h1>⏳ {STATUS_LABEL[status]}</h1>
        <p>{text}</p>
        <div className="row">
          <button className="btn" onClick={refreshProfile}>
            Kiểm tra lại
          </button>
          <button className="btn ghost" onClick={signOut}>
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  )
}
