# Hướng dẫn thiết lập Recipe Sharing Platform

## Bước 1: Tạo Supabase Project

1. Truy cập [https://supabase.com](https://supabase.com)
2. Đăng ký/Đăng nhập
3. Tạo project mới
4. Lưu lại:
   - Project URL
   - Anon/Public Key

## Bước 2: Cấu hình Environment Variables

1. Copy file `.env.local.example` thành `.env.local`
2. Điền thông tin Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Bước 3: Chạy Database Migrations

1. Vào Supabase Dashboard > SQL Editor
2. Chạy từng file migration theo thứ tự:

### Migration 1: Schema
- Mở file `supabase/migrations/001_initial_schema.sql`
- Copy toàn bộ nội dung
- Paste vào SQL Editor và chạy (Run)

### Migration 2: RLS Policies
- Mở file `supabase/migrations/002_rls_policies.sql`
- Copy toàn bộ nội dung
- Paste vào SQL Editor và chạy (Run)

## Bước 4: Tạo Storage Bucket

1. Vào Supabase Dashboard > Storage
2. Click "New bucket"
3. Tên bucket: `recipe-images`
4. Cấu hình:
   - Public bucket: **Bật** (hoặc cấu hình RLS phù hợp)
   - Allowed MIME types: `image/*`
   - File size limit: 5MB (hoặc tùy chỉnh)
5. Click "Create bucket"

### Storage Policies (nếu cần RLS)

Nếu bạn muốn bảo mật hơn, có thể thêm policies:

```sql
-- Cho phép mọi người xem ảnh
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'recipe-images');

-- Cho phép user upload ảnh
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'recipe-images' 
  AND auth.role() = 'authenticated'
);

-- Cho phép user xóa ảnh của mình
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'recipe-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## Bước 5: Tạo một số Tags mẫu (Optional)

Chạy SQL sau để tạo tags phổ biến:

```sql
INSERT INTO tags (name, slug) VALUES
('Eat Clean', 'eat-clean'),
('Keto', 'keto'),
('Vegetarian', 'vegetarian'),
('Vegan', 'vegan'),
('Dessert', 'dessert'),
('Main Course', 'main-course'),
('Appetizer', 'appetizer'),
('Breakfast', 'breakfast'),
('Lunch', 'lunch'),
('Dinner', 'dinner')
ON CONFLICT (slug) DO NOTHING;
```

## Bước 6: Chạy ứng dụng

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000)

## Kiểm tra

1. Đăng ký tài khoản mới
2. Tạo công thức đầu tiên
3. Upload ảnh
4. Kiểm tra feed, search, profile

## Troubleshooting

### Lỗi: "relation does not exist"
- Đảm bảo đã chạy migrations đúng thứ tự
- Kiểm tra lại schema trong Supabase Dashboard > Table Editor

### Lỗi: "new row violates row-level security policy"
- Kiểm tra RLS policies đã được enable
- Đảm bảo user đã đăng nhập khi tạo recipe

### Lỗi upload ảnh
- Kiểm tra bucket `recipe-images` đã được tạo
- Kiểm tra bucket policies
- Kiểm tra file size limit

### Lỗi authentication
- Kiểm tra environment variables
- Kiểm tra Supabase project URL và keys


