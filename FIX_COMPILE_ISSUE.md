# Khắc phục lỗi Server Compile Mãi Không Xong

## Nguyên nhân phổ biến:

### 1. **Port đã được sử dụng**
   - Process cũ vẫn đang chạy trên port 3000
   - Nhiều instance của dev server đang chạy cùng lúc

### 2. **Cache bị corrupt**
   - Thư mục `.next` bị lỗi
   - Cache của Next.js bị hỏng

### 3. **Lỗi trong code**
   - Syntax error khiến Next.js không thể compile
   - Circular dependency
   - Lỗi import/export

### 4. **Environment variables**
   - Thiếu hoặc sai cấu hình `.env.local`
   - Supabase không được cấu hình đúng

## Cách khắc phục:

### Bước 1: Dừng tất cả process Node.js
```powershell
# Windows PowerShell
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

### Bước 2: Xóa cache
```powershell
# Xóa thư mục .next
if (Test-Path .next) { Remove-Item -Recurse -Force .next }

# Xóa cache trong node_modules
if (Test-Path node_modules/.cache) { Remove-Item -Recurse -Force node_modules/.cache }
```

### Bước 3: Kiểm tra port
```powershell
# Kiểm tra port 3000 có đang được sử dụng
netstat -ano | findstr :3000

# Nếu có, kill process đó (thay PID bằng số process ID)
Stop-Process -Id <PID> -Force
```

### Bước 4: Khởi động lại server
```bash
npm run dev
```

## Nếu vẫn không được:

### Thử chạy trên port khác:
```bash
npm run dev -- --port 3001
```

### Hoặc xóa node_modules và cài lại:
```powershell
# Xóa node_modules
Remove-Item -Recurse -Force node_modules

# Cài lại dependencies
npm install

# Chạy lại
npm run dev
```

### Kiểm tra lỗi cụ thể:
```bash
# Chạy build để xem lỗi chi tiết
npm run build
```

## Lưu ý:

- Luôn dừng server cũ trước khi chạy server mới (Ctrl+C)
- Nếu compile mãi, kiểm tra terminal để xem lỗi cụ thể
- Đảm bảo file `.env.local` đã được tạo và cấu hình đúng


