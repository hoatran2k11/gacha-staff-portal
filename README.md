# 🎀 Gacha Staff Portal

Web nội bộ cho Staff của **Gacha Life Community Vietnam**: đăng ký/đăng nhập, nhật ký xử phạt, luật Staff, mẫu trả lời, quản lý Staff.
React + Vite, chạy trên GitHub Pages, dữ liệu lưu ở **Supabase** (Postgres + đăng nhập).

## Cách hoạt động và bảo mật (đọc trước)

- GitHub Pages chỉ là web tĩnh, nên **mã nguồn và anon key nằm công khai trong trình duyệt**. Việc này bình thường với Supabase.
- Quyền truy cập thật sự được kiểm soát bởi **Row Level Security trong `supabase/schema.sql`**, không phải bởi giao diện. Người lạ có mở được trang cũng không đọc được dữ liệu.
- **Tuyệt đối không** đưa `service_role` key vào dự án hay GitHub.
- Đăng ký xong ở trạng thái **Chờ duyệt**, Admin duyệt mới vào được. Không ai tự nâng quyền cho mình được (có trigger chặn ở CSDL).
- Mật khẩu do Supabase Auth băm và lưu riêng, bảng của dự án không chứa mật khẩu.
- Vụ **nhạy cảm** (an toàn trẻ em, tự làm hại): CSDL **từ chối** lưu mô tả và bằng chứng, chỉ lưu loại vụ, ID và hành động. Chỉ Moderator trở lên xem được.
- Nhật ký xử phạt chứa ID Discord của thành viên (nhiều bạn nhỏ tuổi). Chỉ duyệt người bạn thật sự tin, và bật 2FA cho tài khoản Supabase của bạn.

| Quyền | Xem nhật ký | Ghi vụ | Xem vụ nhạy cảm | Sửa luật, duyệt Staff |
|---|---|---|---|---|
| Helper | ✅ | ❌ | ❌ | ❌ |
| Moderator | ✅ | ✅ | ✅ | ❌ |
| Admin | ✅ | ✅ | ✅ | ✅ (chỉ Helper/Moderator) |
| Owner | ✅ | ✅ | ✅ | ✅ (mọi quyền) |

## Cài đặt từng bước

### 1. Tạo cơ sở dữ liệu Supabase
1. Vào [supabase.com](https://supabase.com), tạo tài khoản (bật 2FA) và **New project**. Đặt mật khẩu database mạnh.
2. Vào **SQL Editor → New query**, dán toàn bộ `supabase/schema.sql` và bấm **Run**.
3. Vào **Authentication → Sign In / Providers → Email**: nên bật **Confirm email**. Đặt độ dài mật khẩu tối thiểu 10 và bật chặn mật khẩu bị lộ nếu có tùy chọn.
4. Vào **Authentication → URL Configuration**: đặt **Site URL** là địa chỉ GitHub Pages của bạn (vd `https://tenban.github.io/gacha-staff-portal/`).
5. Vào **Project Settings → API**, chép **Project URL** và **anon public key**.

### 2. Chạy thử trên máy
```bash
cp .env.example .env     # điền URL và anon key vào file .env
npm install
npm run dev
```

### 3. Đưa lên GitHub Pages
1. Tạo repo GitHub (nên để **private** nếu gói của bạn cho phép Pages với repo private, nếu không thì public cũng được vì key là loại công khai), rồi đẩy mã lên nhánh `main`.
2. Repo → **Settings → Secrets and variables → Actions → New repository secret**, thêm 2 secret:
   `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`.
3. Repo → **Settings → Pages → Source: GitHub Actions**.
4. Đẩy code, tab **Actions** sẽ tự build và deploy. Địa chỉ web hiện ở cuối workflow.

### 4. Tạo Owner đầu tiên
1. Mở web, **Đăng ký** bằng email của bạn (xác nhận email nếu có bật).
2. Trong Supabase **SQL Editor**, chạy (thay email của bạn):
```sql
update public.profiles
  set role = 'owner', status = 'approved'
  where id = (select id from auth.users where email = 'EMAIL_CUA_BAN@example.com');
```
3. Đăng nhập lại. Từ giờ bạn duyệt Staff ngay trong mục **Quản lý Staff**.

## Cấu trúc
```
supabase/schema.sql      bảng, quyền (RLS), trigger bảo vệ, nội dung luật & mẫu trả lời
src/lib/supabase.js      kết nối + hàm kiểm tra quyền
src/context/             trạng thái đăng nhập
src/pages/               Login, Register, Pending, Dashboard, Logs, LogNew, Docs, Members
.github/workflows/       tự động deploy lên GitHub Pages
```

## Ghi chú
- Dùng `HashRouter` (địa chỉ dạng `/#/nhat-ky`) vì GitHub Pages không hỗ trợ đường dẫn động.
- Trang có `noindex` để công cụ tìm kiếm không đưa vào kết quả.
- Muốn thêm tính năng (sửa vụ đã ghi, xuất CSV, đăng nhập bằng Discord…) thì thêm trang mới trong `src/pages` và bảng/policy mới trong `schema.sql`.
