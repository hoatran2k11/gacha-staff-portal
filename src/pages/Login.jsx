import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) setError('Email hoặc mật khẩu chưa đúng, hoặc email chưa được xác nhận.')
    setBusy(false)
  }

  return (
    <div className="center-screen">
      <form className="card narrow" onSubmit={submit}>
        <img src="icon.svg" alt="" width="72" height="72" className="logo" />
        <h1>Staff Portal</h1>
        <p className="muted">Dành riêng cho Staff của Gacha Life Community Vietnam 🎀</p>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Mật khẩu
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
        <p className="muted small center">
          Chưa có tài khoản? <Link to="/dang-ky">Đăng ký</Link> (cần Admin duyệt)
        </p>
      </form>
    </div>
  )
}
