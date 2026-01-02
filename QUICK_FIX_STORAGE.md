# Khắc phục lỗi "Bucket not found"

## Lỗi: "Bucket not found" khi upload ảnh

Lỗi này xảy ra khi bucket `recipe-images` chưa được tạo trong Supabase Storage.

## Cách khắc phục (5 phút):

### Bước 1: Mở Supabase Dashboard
1. Truy cập [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Chọn project của bạn

### Bước 2: Tạo Storage Bucket
1. Vào menu bên trái, click **Storage**
2. Click nút **"New bucket"** (màu xanh)
3. Điền thông tin:
   - **Name**: `recipe-images` (phải đúng tên này)
   - **Public bucket**: Bật (toggle ON) - để mọi người có thể xem ảnh
   - **File size limit**: 5MB (hoặc để trống)
   - **Allowed MIME types**: `image/*` (hoặc để trống)
4. Click **"Create bucket"**

### Bước 3: Kiểm tra
- Bucket `recipe-images` sẽ xuất hiện trong danh sách
- Thử upload ảnh lại trong ứng dụng

## Nếu vẫn gặp lỗi "Permission denied":

### Thêm Storage Policies (nếu cần):

1. Vào **Storage** > **Policies** (tab bên cạnh "Buckets")
2. Chọn bucket `recipe-images`
3. Click **"New Policy"**
4. Chọn template **"For full customization"**
5. Thêm các policies sau:

#### Policy 1: Public Read Access
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'recipe-images');
```

#### Policy 2: Authenticated Upload
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'recipe-images' 
  AND auth.role() = 'authenticated'
);
```

#### Policy 3: Users can delete own files
```sql
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'recipe-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## Lưu ý:

- Tên bucket phải chính xác: `recipe-images` (không có khoảng trắng, chữ thường)
- Nếu bucket đã tồn tại nhưng vẫn lỗi, kiểm tra lại policies
- Đảm bảo bạn đã đăng nhập trong ứng dụng

## Sau khi tạo bucket:

1. Refresh lại trang tạo công thức
2. Thử upload ảnh lại
3. Nếu thành công, bạn sẽ thấy preview ảnh


