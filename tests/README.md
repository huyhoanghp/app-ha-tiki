# Tests - App Tiết Kiệm

Test E2E bằng Playwright (Chrome thật, headless=false, chống automation flag).

## Chuẩn bị

```powershell
# 1. Server tĩnh (port 8123)
node tools\static-server.js .   # hoặc bất kỳ static server nào trỏ về thư mục gốc

# 2. Cài playwright (nơi khác đã cài sẵn: thư mục skill playwright)
```

## Chạy

```powershell
$env:BASE_URL = 'http://localhost:8123'
node <thư-mục-playwright>\run.js tests\smoke.js     # đăng nhập + tổng tiền + 0 lỗi console
node <thư-mục-playwright>\run.js tests\test-gd1.js  # GĐ1: hero/skeleton/offline/theme (18 checks)
node <thư-mục-playwright>\run.js tests\test-gd2.js  # GĐ2: mục tiêu/heatmap/backup/khoá app (26 checks)
```

## Lưu ý QUAN TRỌNG

- **KHÔNG viết test CRUD giao dịch chạy trực tiếp trên Firebase thật** — đã từng làm hỏng dữ liệu (sai selector → sửa/xóa nhầm giao dịch kiểm kê). Nếu cần test CRUD: backup trước (`Cài đặt → Xuất dữ liệu`) hoặc chạy trên user test riêng.
- Test đăng nhập bằng tài khoản thật (`huyhoanghp@gmail.com`) — chỉ đọc, trừ test-gd2 tạo/xóa **mục tiêu** (có self-cleanup).
- Ngưỡng khóa app 2 giây: khi giả lập `visibilitychange` phải chờ > 2s giữa hidden → visible.
- Giao dịch dùng combo tự xây (`#tx-denom` là input readonly) — không dùng `selectOption`.
