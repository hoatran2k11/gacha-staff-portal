export default function SetupNotice() {
  return (
    <div className="center-screen">
      <div className="card narrow">
        <h1>⚙️ Chưa cấu hình cơ sở dữ liệu</h1>
        <p>
          Trang chưa có thông tin kết nối Supabase. Tạo file <code>.env</code> (xem <code>.env.example</code>) với{' '}
          <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code>, rồi chạy lại. Khi deploy lên GitHub
          Pages, thêm hai giá trị này vào <em>Settings → Secrets and variables → Actions</em>.
        </p>
      </div>
    </div>
  )
}
