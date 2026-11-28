import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase, atLeast, SEVERITY_LABEL } from '../lib/supabase.js'

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({ week: 0, review: 0, pending: 0, staff: 0 })
  const [recent, setRecent] = useState([])
  const isAdmin = atLeast(profile, 'admin')

  useEffect(() => {
    let active = true
    async function load() {
      const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString()
      const [week, review, staff, recentRes, pending] = await Promise.all([
        supabase.from('punishment_logs').select('id', { count: 'exact', head: true }).gte('created_at', weekAgo),
        supabase
          .from('punishment_logs')
          .select('id', { count: 'exact', head: true })
          .eq('needs_admin', true)
          .eq('admin_reviewed', false),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase
          .from('punishment_logs')
          .select('id, created_at, is_sensitive, case_type, rule_ref, severity, action, member_name')
          .order('created_at', { ascending: false })
          .limit(5),
        isAdmin
          ? supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending')
          : Promise.resolve({ count: 0 }),
      ])
      if (!active) return
      setStats({ week: week.count ?? 0, review: review.count ?? 0, staff: staff.count ?? 0, pending: pending.count ?? 0 })
      setRecent(recentRes.data ?? [])
    }
    load()
    return () => {
      active = false
    }
  }, [isAdmin])

  return (
    <>
      <h1>Chào {profile.display_name} 🌸</h1>
      <p className="muted">Cảm ơn bạn đã cùng giữ cho cộng đồng thật xinh và an toàn.</p>

      <div className="grid4">
        <div className="card stat">
          <span className="muted small">Vụ 7 ngày qua</span>
          <strong>{stats.week}</strong>
        </div>
        <div className="card stat">
          <span className="muted small">Cần Admin xem lại</span>
          <strong>{stats.review}</strong>
        </div>
        <div className="card stat">
          <span className="muted small">Staff đang hoạt động</span>
          <strong>{stats.staff}</strong>
        </div>
        {isAdmin && (
          <Link to="/thanh-vien" className="card stat link">
            <span className="muted small">Chờ duyệt</span>
            <strong>{stats.pending}</strong>
          </Link>
        )}
      </div>

      <div className="card">
        <div className="row between">
          <h2>Vụ gần đây</h2>
          <Link to="/nhat-ky">Xem tất cả →</Link>
        </div>
        {recent.length === 0 && <p className="muted">Chưa có vụ nào được ghi.</p>}
        {recent.map((l) => (
          <div key={l.id} className="line">
            <span>
              <strong>#{String(l.id).padStart(4, '0')}</strong>{' '}
              {l.is_sensitive ? '🔒 Vụ nhạy cảm' : `${l.member_name || 'Không rõ tên'} · ${l.rule_ref}`}
            </span>
            <span className="muted small">
              {SEVERITY_LABEL[l.severity]} · {l.action}
            </span>
          </div>
        ))}
      </div>

      <div className="card soft">
        <h2>🛡️ Nhắc nhanh</h2>
        <ul>
          <li>Không bao giờ yêu cầu giấy tờ, ảnh mặt hay thông tin cá nhân của thành viên.</li>
          <li>Không nhắn riêng một mình với thành viên dưới 18. Trao đổi trong ticket.</li>
          <li>Vụ nhạy cảm: chỉ ghi ID và hành động, không dán lại nội dung.</li>
        </ul>
      </div>
    </>
  )
}
