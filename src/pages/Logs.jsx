import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase, atLeast, SEVERITY_LABEL } from '../lib/supabase.js'

const fmt = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
const yn = (v) => (v ? '✅ Có' : '❌ Không')

export default function Logs() {
  const { profile } = useAuth()
  const [rows, setRows] = useState([])
  const [authors, setAuthors] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [sev, setSev] = useState('all')
  const [open, setOpen] = useState(null)
  const canWrite = atLeast(profile, 'moderator')
  const isAdmin = atLeast(profile, 'admin')

  async function load() {
    setLoading(true)
    const [logs, people] = await Promise.all([
      supabase.from('punishment_logs').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('profiles').select('id, display_name'),
    ])
    if (logs.error) setError('Không tải được nhật ký. Hãy thử tải lại trang.')
    setRows(logs.data ?? [])
    setAuthors(Object.fromEntries((people.data ?? []).map((p) => [p.id, p.display_name])))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    return rows.filter((r) => {
      if (sev !== 'all' && r.severity !== sev) return false
      if (!term) return true
      return [r.member_name, r.member_discord_id, r.rule_ref, r.action, r.case_type, String(r.id)]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(term))
    })
  }, [rows, q, sev])

  async function markReviewed(row) {
    const { error: err } = await supabase.from('punishment_logs').update({ admin_reviewed: !row.admin_reviewed }).eq('id', row.id)
    if (err) return setError('Không cập nhật được: ' + err.message)
    load()
  }

  async function remove(row) {
    if (!window.confirm(`Xóa vụ #${String(row.id).padStart(4, '0')}? Không thể hoàn tác.`)) return
    const { error: err } = await supabase.from('punishment_logs').delete().eq('id', row.id)
    if (err) return setError('Không xóa được: ' + err.message)
    load()
  }

  return (
    <>
      <div className="row between">
        <h1>📝 Nhật ký xử phạt</h1>
        {canWrite && (
          <Link className="btn" to="/nhat-ky/moi">
            + Ghi vụ mới
          </Link>
        )}
      </div>

      <div className="card row">
        <input
          className="grow"
          placeholder="Tìm theo tên, ID Discord, điều luật, mã vụ…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={sev} onChange={(e) => setSev(e.target.value)}>
          <option value="all">Mọi mức độ</option>
          <option value="light">Nhẹ</option>
          <option value="medium">Trung bình</option>
          <option value="severe">Nghiêm trọng</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Đang tải…</p>}
      {!loading && shown.length === 0 && <p className="muted">Không có vụ nào phù hợp.</p>}

      {shown.map((r) => (
        <div key={r.id} className={'card log' + (r.is_sensitive ? ' sensitive' : '')}>
          <button className="log-head" onClick={() => setOpen(open === r.id ? null : r.id)}>
            <span>
              <strong>#{String(r.id).padStart(4, '0')}</strong>{' '}
              {r.is_sensitive ? `🔒 ${r.case_type}` : `${r.member_name || 'Không rõ tên'} · ${r.rule_ref}`}
            </span>
            <span className="muted small">
              {SEVERITY_LABEL[r.severity]} · {r.action} · {fmt(r.created_at)}
              {r.needs_admin && !r.admin_reviewed ? ' · ⚠️ chờ Admin' : ''}
            </span>
          </button>
          {open === r.id && (
            <div className="log-body">
              <dl>
                <dt>Staff xử lý</dt>
                <dd>{authors[r.created_by] ?? 'Không rõ'}</dd>
                {r.member_discord_id && (
                  <>
                    <dt>ID Discord</dt>
                    <dd>
                      <code>{r.member_discord_id}</code>
                    </dd>
                  </>
                )}
                {r.source && (
                  <>
                    <dt>Nguồn phát hiện</dt>
                    <dd>{r.source}</dd>
                  </>
                )}
                {r.summary && (
                  <>
                    <dt>Chuyện đã xảy ra</dt>
                    <dd>{r.summary}</dd>
                  </>
                )}
                {r.evidence && (
                  <>
                    <dt>Bằng chứng</dt>
                    <dd>{r.evidence}</dd>
                  </>
                )}
                <dt>Hình thức xử lý</dt>
                <dd>
                  {r.action}
                  {r.duration ? ` (${r.duration})` : ''}
                </dd>
                {!r.is_sensitive && (
                  <>
                    <dt>Đã thông báo thành viên</dt>
                    <dd>{yn(r.notified)}</dd>
                    <dt>Được kháng cáo</dt>
                    <dd>{yn(r.appealable)}</dd>
                    <dt>Lần vi phạm</dt>
                    <dd>Lần {r.offense_no}</dd>
                  </>
                )}
                {r.is_sensitive && (
                  <>
                    <dt>Đã báo cáo Discord</dt>
                    <dd>{yn(r.reported_to_discord)}</dd>
                  </>
                )}
                <dt>Cần Admin xem lại</dt>
                <dd>
                  {yn(r.needs_admin)}
                  {r.needs_admin ? (r.admin_reviewed ? ' · đã xem' : ' · chưa xem') : ''}
                </dd>
                {r.notes && (
                  <>
                    <dt>Ghi chú</dt>
                    <dd>{r.notes}</dd>
                  </>
                )}
              </dl>
              {isAdmin && (
                <div className="row">
                  {r.needs_admin && (
                    <button className="btn small" onClick={() => markReviewed(r)}>
                      {r.admin_reviewed ? 'Bỏ đánh dấu đã xem' : 'Đánh dấu đã xem'}
                    </button>
                  )}
                  <button className="btn ghost small danger" onClick={() => remove(r)}>
                    Xóa vụ
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  )
}
