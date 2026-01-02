# Troubleshooting Guide

## Lỗi 404 khi truy cập `/recipes/new`

### Nguyên nhân có thể:

1. **Chưa cấu hình Supabase**
   - Tạo file `.env.local` trong thư mục gốc
   - Thêm các biến môi trường:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```
   - Khởi động lại dev server sau khi thêm file `.env.local`

2. **Route không được nhận diện**
   - Đảm bảo cấu trúc thư mục đúng: `app/recipes/new/page.tsx`
   - Xóa thư mục `.next` và chạy lại:
     ```bash
     rm -rf .next
     npm run dev
     ```

3. **Middleware đang chặn route**
   - Đã được sửa trong phiên bản mới nhất
   - Route `/recipes/*` giờ được phép truy cập

4. **Lỗi trong quá trình render**
   - Kiểm tra console trong browser (F12)
   - Kiểm tra terminal nơi chạy `npm run dev`
   - Xem có lỗi nào liên quan đến Supabase không

### Cách kiểm tra:

1. **Kiểm tra file `.env.local` tồn tại:**
   ```bash
   ls -la .env.local
   # hoặc trên Windows:
   dir .env.local
   ```

2. **Kiểm tra environment variables:**
   - Mở file `.env.local`
   - Đảm bảo có đầy đủ 2 dòng:
     - `NEXT_PUBLIC_SUPABASE_URL=...`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`

3. **Kiểm tra Supabase project:**
   - Đăng nhập vào Supabase Dashboard
   - Vào Settings > API
   - Copy URL và anon key

4. **Khởi động lại dev server:**
   ```bash
   # Dừng server (Ctrl+C)
   # Xóa cache
   rm -rf .next
   # Chạy lại
   npm run dev
   ```

## Lỗi khác

### "Missing Supabase environment variables"
- Tạo file `.env.local` với đầy đủ thông tin Supabase
- Khởi động lại dev server

### "relation does not exist"
- Chưa chạy database migrations
- Vào Supabase Dashboard > SQL Editor
- Chạy file `supabase/migrations/001_initial_schema.sql`
- Chạy file `supabase/migrations/002_rls_policies.sql`

### "new row violates row-level security policy"
- Kiểm tra RLS policies đã được enable
- Đảm bảo user đã đăng nhập
- Kiểm tra policies trong file `002_rls_policies.sql`

### Lỗi upload ảnh
- Kiểm tra bucket `recipe-images` đã được tạo trong Supabase Storage
- Kiểm tra bucket policies
- Kiểm tra file size limit

## Liên hệ

Nếu vẫn gặp vấn đề, vui lòng:
1. Kiểm tra console errors (browser và terminal)
2. Kiểm tra Supabase Dashboard logs
3. Xem file `SETUP.md` để đảm bảo đã setup đầy đủ


