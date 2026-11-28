import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase, atLeast } from '../lib/supabase.js'

const COPY = {
  rule: { title: '📜 Luật Staff', empty: 'Chưa có nội dung.', add: '+ Thêm điều' },
  reply: { title: '💬 Mẫu trả lời nhanh', empty: 'Chưa có mẫu nào.', add: '+ Thêm mẫu' },
}

export default function Docs({ kind }) {
  const { profile } = useAuth()
  const isAdmin = atLeast(profile, 'admin')
  const [docs, setDocs] = useState([])
  const [editing, setEditing] = useState(null) // {id|null, title, body}
  const [copied, setCopied] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error: err } = await supabase
      .from('staff_docs')
      .select('*')
      .eq('kind', kind)
      .order('sort')
      .order('id')
    if (err) setError('Không tải được nội dung.')
    setDocs(data ?? [])
  }

  useEffect(() => {
    setEditing(null)
    load()
  }, [kind])

  async function save(e) {
    e.preventDefault()
    setError('')
    const row = { kind, title: editing.title.trim(), body: editing.body.trim(), updated_at: new Date().toISOString() }
    if (!row.title || !row.body) return setError('Cần nhập cả tiêu đề và nội dung.')
    const res = editing.id
      ? await supabase.from('staff_docs').update(row).eq('id', editing.id)
      : await supabase.from('staff_docs').insert({ ...row, sort: (docs.at(-1)?.sort ?? 0) + 10 })
    if (res.error) return setError('Không lưu được: ' + res.error.message)
    setEditing(null)
    load()
  }

  async function remove(d) {
    if (!window.confirm(`Xóa "${d.title}"?`)) return
    const { error: err } = await supabase.from('staff_docs').delete().eq('id', d.id)
    if (err) return setError('Không xóa được: ' + err.message)
    load()
  }

  async function copy(d) {
    try {
      await navigator.clipboard.writeText(d.body)
      setCopied(d.id)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      setError('Trình duyệt không cho sao chép tự động, hãy bôi đen và copy thủ công.')
    }
  }

  return (
    <>
      <div className="row between">
        <h1>{COPY[kind].title}</h1>
        {isAdmin && !editing && (
          <button className="btn" onClick={() => setEditing({ id: null, title: '', body: '' })}>
            {COPY[kind].add}
          </button>
        )}
      </div>
      {error && <p className="error">{error}</p>}

      {editing && (
        <form className="card form" onSubmit={save}>
          <label>
            Tiêu đề
            <input maxLength={120} required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </label>
          <label>
            Nội dung
            <textarea rows={8} maxLength={4000} required value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
          </label>
          <div className="row">
            <button className="btn">Lưu</button>
            <button type="button" className="btn ghost" onClick={() => setEditing(null)}>
              Hủy
            </button>
          </div>
        </form>
      )}

      {docs.length === 0 && !editing && <p className="muted">{COPY[kind].empty}</p>}
      {docs.map((d) => (
        <div key={d.id} className="card">
          <div className="row between">
            <h2>{d.title}</h2>
            <div className="row">
              {kind === 'reply' && (
                <button className="btn small" onClick={() => copy(d)}>
                  {copied === d.id ? 'Đã chép ✓' : 'Sao chép'}
                </button>
              )}
              {isAdmin && (
                <>
                  <button className="btn ghost small" onClick={() => setEditing({ id: d.id, title: d.title, body: d.body })}>
                    Sửa
                  </button>
                  <button className="btn ghost small danger" onClick={() => remove(d)}>
                    Xóa
                  </button>
                </>
              )}
            </div>
          </div>
          <p className="prewrap">{d.body}</p>
        </div>
      ))}
    </>
  )
}
