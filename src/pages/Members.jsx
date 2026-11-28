import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase, ROLE_LEVEL, ROLE_LABEL, STATUS_LABEL } from '../lib/supabase.js'

const fmt = (iso) => new Date(iso).toLocaleDateString('vi-VN')

export default function Members() {
  const { profile } = useAuth()
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const isOwner = profile.role === 'owner'

  async function load() {
    const { data, error: err } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (err) setError('Không tải được danh sách.')
    setRows(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function update(row, patch) {
    setError('')
    setBusyId(row.id)
    const { error: err } = await supabase.from('profiles').update(patch).eq('id', row.id)
    setBusyId(null)
    if (err) return setError(err.message)
    load()
  }

  // Admin chỉ chỉnh được Helper/Moderator; Owner chỉnh được mọi người (CSDL cũng kiểm tra lại)
  const canEdit = (r) => r.id !== profile.id && (isOwner || ROLE_LEVEL[r.role] < ROLE_LEVEL.admin)
  const roleOptions = isOwner ? ['helper', 'moderator', 'admin', 'owner'] : ['helper', 'moderator']

  const pending = rows.filter((r) => r.status === 'pending')
  const others = rows.filter((r) => r.status !== 'pending')

  const renderRow = (r) => (
    <div key={r.id} className="line wrap">
      <span>
        <strong>{r.display_name}</strong> <span className="muted small">{r.discord_tag || 'chưa ghi tên Discord'}</span>
        <br />
        <span className="muted small">
          Đăng ký {fmt(r.created_at)} · {STATUS_LABEL[r.status]} · {ROLE_LABEL[r.role]}
        </span>
      </span>
      {canEdit(r) ? (
        <span className="row">
          {r.status !== 'approved' && (
            <button className="btn small" disabled={busyId === r.id} onClick={() => update(r, { status: 'approved' })}>
              Duyệt
            </button>
          )}
          {r.status === 'pending' && (
            <button className="btn ghost small danger" disabled={busyId === r.id} onClick={() => update(r, { status: 'rejected' })}>
              Từ chối
            </button>
          )}
          {r.status === 'approved' && (
            <>
              <select
                value={r.role}
                disabled={busyId === r.id}
                onChange={(e) => update(r, { role: e.target.value })}
                aria-label={`Quyền của ${r.display_name}`}
              >
                {roleOptions.map((o) => (
                  <option key={o} value={o}>
                    {ROLE_LABEL[o]}
                  </option>
                ))}
              </select>
              <button className="btn ghost small danger" disabled={busyId === r.id} onClick={() => update(r, { status: 'suspended' })}>
                Tạm khóa
              </button>
            </>
          )}
        </span>
      ) : (
        <span className="muted small">{r.id === profile.id ? 'Bạn' : 'Chỉ Owner chỉnh được'}</span>
      )}
    </div>
  )

  return (
    <>
      <h1>👥 Quản lý Staff</h1>
      <p className="muted">
        Chỉ duyệt người bạn đã biết rõ. Đối chiếu tên Discord với người thật trong đội ngũ trước khi bấm Duyệt.
      </p>
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h2>Chờ duyệt ({pending.length})</h2>
        {pending.length === 0 && <p className="muted">Không có yêu cầu nào.</p>}
        {pending.map(renderRow)}
      </div>
      <div className="card">
        <h2>Tất cả Staff ({others.length})</h2>
        {others.map(renderRow)}
      </div>
    </>
  )
}
