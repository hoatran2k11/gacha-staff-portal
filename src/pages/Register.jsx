import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function Register() {
  const [form, setForm] = useState({ display_name: '', discord_tag: '', email: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 10) return setError('Mật khẩu cần ít nhất 10 ký tự.')
    if (form.password !== form.confirm) return setError('Hai mật khẩu chưa khớp.')
    setBusy(true)
    const { error: err } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: { data: { display_name: form.display_name.trim(), discord_tag: form.discord_tag.trim() } },
    })
    setBusy(false)
    if (err) return setError('Không đăng ký được: ' + err.message)
    setDone(true)
  }

  if (done) {
    return (
      <div className="center-screen">
        <div className="card narrow">
          <h1>🎀 Đã gửi đăng ký</h1>
          <p>
            Nếu dự án bật xác nhận email, hãy mở email và bấm link xác nhận. Sau đó Admin sẽ xem và duyệt tài khoản
            của bạn. Bạn chưa vào được khu Staff cho tới khi được duyệt.
          </p>
          <Link className="btn" to="/login">
            Về trang đăng nhập
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="center-screen">
      <form className="card narrow" onSubmit={submit}>
        <h1>Đăng ký Staff</h1>
        <p className="muted">Chỉ dành cho người đã được Admin mời. Tài khoản cần được duyệt mới dùng được.</p>
        <label>
          Tên hiển thị
          <input required maxLength={40} value={form.display_name} onChange={set('display_name')} />
        </label>
        <label>
          Tên Discord (để Admin nhận ra bạn)
          <input maxLength={40} value={form.discord_tag} onChange={set('discord_tag')} placeholder="vd: tenban" />
        </label>
        <label>
          Email
          <input type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
        </label>
        <label>
          Mật khẩu (từ 10 ký tự)
          <input type="password" required autoComplete="new-password" value={form.password} onChange={set('password')} />
        </label>
        <label>
          Nhập lại mật khẩu
          <input type="password" required autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? 'Đang gửi…' : 'Đăng ký'}
        </button>
        <p className="muted small center">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </form>
    </div>
  )
}
