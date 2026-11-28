import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

const RULES = [
  'Điều 1 (Độ tuổi)',
  'Điều 2 (Gacha Heat / 18+)',
  'Điều 3 (Kinh dị, gore, tự làm hại)',
  'Điều 4 (Văn hóa ứng xử)',
  'Điều 5 (Bản quyền)',
  'Điều 6 (Khu Sáng tạo)',
  'Điều 7 (Chat chung & Voice)',
  'Điều 8 (Quyền riêng tư & an toàn)',
  'Điều 9 (Quảng cáo, spam, bot)',
  'Khác',
]
const ACTIONS = ['Nhắc nhở', 'Cảnh cáo', 'Timeout', 'Kick', 'Ban']
const SENSITIVE_TYPES = [
  'Người lớn tiếp cận thành viên dưới 18',
  'Thành viên dưới 13 tuổi',
  'Dấu hiệu tự làm hại',
  'Khác (nhạy cảm)',
]
const SENSITIVE_ACTIONS = ['Ban ngay', 'Gỡ role + mời rời server', 'Đã nhắn hỏi thăm', 'Chuyển Admin xử lý']
const SOURCES = ['AutoMod', 'Thành viên báo cáo (ticket)', 'Staff tự phát hiện']

const blank = {
  member_name: '',
  member_discord_id: '',
  rule_ref: RULES[0],
  severity: 'light',
  source: SOURCES[0],
  summary: '',
  evidence: '',
  action: ACTIONS[0],
  duration: '',
  notified: true,
  appealable: true,
  offense_no: 1,
  needs_admin: false,
  notes: '',
  case_type: SENSITIVE_TYPES[0],
  reported_to_discord: false,
}

export default function LogNew() {
  const navigate = useNavigate()
  const [sensitive, setSensitive] = useState(false)
  const [f, setF] = useState(blank)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  function switchMode(next) {
    setSensitive(next)
    setF({ ...f, action: next ? SENSITIVE_ACTIONS[0] : ACTIONS[0], needs_admin: next ? true : f.needs_admin })
    setError('')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    const id = f.member_discord_id.trim()
    if (id && !/^[0-9]{15,20}$/.test(id)) return setError('ID Discord chỉ gồm 15 đến 20 chữ số.')

    const base = {
      is_sensitive: sensitive,
      member_discord_id: id || null,
      action: f.action,
      needs_admin: f.needs_admin,
      notes: f.notes.trim() || null,
    }
    const payload = sensitive
      ? {
          ...base,
          case_type: f.case_type,
          severity: 'severe',
          reported_to_discord: f.reported_to_discord,
          // Vụ nhạy cảm: KHÔNG lưu tên, mô tả hay bằng chứng (CSDL cũng chặn các trường này)
          member_name: null,
          summary: null,
          evidence: null,
        }
      : {
          ...base,
          member_name: f.member_name.trim() || null,
          rule_ref: f.rule_ref,
          severity: f.severity,
          source: f.source,
          summary: f.summary.trim(),
          evidence: f.evidence.trim() || null,
          duration: f.action === 'Timeout' ? f.duration.trim() || null : null,
          notified: f.notified,
          appealable: f.appealable,
          offense_no: Number(f.offense_no) || 1,
        }
    if (!sensitive && !payload.summary) return setError('Hãy mô tả ngắn chuyện đã xảy ra.')

    setBusy(true)
    const { error: err } = await supabase.from('punishment_logs').insert(payload)
    setBusy(false)
    if (err) return setError('Không lưu được: ' + err.message)
    navigate('/nhat-ky')
  }

  return (
    <>
      <h1>Ghi vụ mới</h1>
      <div className="tabs">
        <button type="button" className={!sensitive ? 'tab on' : 'tab'} onClick={() => switchMode(false)}>
          📝 Vụ thông thường
        </button>
        <button type="button" className={sensitive ? 'tab on' : 'tab'} onClick={() => switchMode(true)}>
          🔒 Vụ nhạy cảm
        </button>
      </div>

      <form className="card form" onSubmit={submit}>
        {sensitive ? (
          <>
            <p className="notice">
              Vụ nhạy cảm chỉ Moderator trở lên xem được. <strong>Không nhập tên, mô tả hay bằng chứng</strong> ở đây,
              chỉ ghi loại vụ, ID và hành động. Không chụp lại hoặc chuyển tiếp nội dung liên quan trẻ em.
            </p>
            <label>
              Loại vụ
              <select value={f.case_type} onChange={set('case_type')}>
                {SENSITIVE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              ID Discord của thành viên liên quan
              <input inputMode="numeric" value={f.member_discord_id} onChange={set('member_discord_id')} placeholder="vd: 123456789012345678" />
            </label>
            <label>
              Hình thức xử lý
              <select value={f.action} onChange={set('action')}>
                {SENSITIVE_ACTIONS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={f.reported_to_discord} onChange={set('reported_to_discord')} /> Đã báo cáo cho Discord
            </label>
            <label className="check">
              <input type="checkbox" checked={f.needs_admin} onChange={set('needs_admin')} /> Đã báo Admin/Owner
            </label>
            <label>
              Ghi chú ngắn (không chi tiết riêng tư)
              <textarea rows={3} maxLength={400} value={f.notes} onChange={set('notes')} />
            </label>
          </>
        ) : (
          <>
            <div className="two">
              <label>
                Tên hiển thị của thành viên
                <input maxLength={80} value={f.member_name} onChange={set('member_name')} />
              </label>
              <label>
                ID Discord
                <input inputMode="numeric" value={f.member_discord_id} onChange={set('member_discord_id')} placeholder="15 đến 20 chữ số" />
              </label>
            </div>
            <div className="two">
              <label>
                Điều luật vi phạm
                <select value={f.rule_ref} onChange={set('rule_ref')}>
                  {RULES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Mức độ
                <select value={f.severity} onChange={set('severity')}>
                  <option value="light">🟢 Nhẹ</option>
                  <option value="medium">🟡 Trung bình</option>
                  <option value="severe">🔴 Nghiêm trọng</option>
                </select>
              </label>
            </div>
            <label>
              Nguồn phát hiện
              <select value={f.source} onChange={set('source')}>
                {SOURCES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Chuyện đã xảy ra (đúng sự thật, không suy đoán)
              <textarea rows={3} maxLength={600} required value={f.summary} onChange={set('summary')} />
            </label>
            <label>
              Bằng chứng (link tin nhắn hoặc ID, không dán lại nội dung nhạy cảm)
              <input maxLength={400} value={f.evidence} onChange={set('evidence')} />
            </label>
            <div className="two">
              <label>
                Hình thức xử lý
                <select value={f.action} onChange={set('action')}>
                  {ACTIONS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {f.action === 'Timeout' && (
                <label>
                  Thời gian timeout
                  <input maxLength={40} value={f.duration} onChange={set('duration')} placeholder="vd: 1 giờ" />
                </label>
              )}
              <label>
                Lần vi phạm thứ
                <input type="number" min={1} max={99} value={f.offense_no} onChange={set('offense_no')} />
              </label>
            </div>
            <div className="checks">
              <label className="check">
                <input type="checkbox" checked={f.notified} onChange={set('notified')} /> Đã thông báo cho thành viên
              </label>
              <label className="check">
                <input type="checkbox" checked={f.appealable} onChange={set('appealable')} /> Được kháng cáo
              </label>
              <label className="check">
                <input type="checkbox" checked={f.needs_admin} onChange={set('needs_admin')} /> Cần Admin xem lại
              </label>
            </div>
            <label>
              Ghi chú thêm
              <textarea rows={2} maxLength={400} value={f.notes} onChange={set('notes')} />
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn" disabled={busy}>
            {busy ? 'Đang lưu…' : 'Lưu vụ'}
          </button>
          <button type="button" className="btn ghost" onClick={() => navigate('/nhat-ky')}>
            Hủy
          </button>
        </div>
      </form>
    </>
  )
}
