import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured = Boolean(url && key)

// Chỉ dùng anon key. Mọi quyền truy cập thật sự do Row Level Security trong schema.sql quyết định.
export const supabase = isConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

export const ROLE_LEVEL = { helper: 1, moderator: 2, admin: 3, owner: 4 }
export const ROLE_LABEL = { helper: 'Helper', moderator: 'Moderator', admin: 'Admin', owner: 'Owner' }
export const STATUS_LABEL = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  suspended: 'Tạm khóa',
}
export const SEVERITY_LABEL = { light: '🟢 Nhẹ', medium: '🟡 Trung bình', severe: '🔴 Nghiêm trọng' }

export const atLeast = (profile, role) =>
  Boolean(profile) && profile.status === 'approved' && ROLE_LEVEL[profile.role] >= ROLE_LEVEL[role]
