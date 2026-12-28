# CatHome (SmartStayVN) — Ứng Dụng Đa Nền Tảng Quản Lý & Đặt Phòng Homestay Xem Phim

Hệ thống quản lý và đặt phòng Homestay chiếu phim mini 200 inch (**CatHome / SmartStayVN**) vận hành đồng bộ trên **Web, iOS và Android** từ một mã nguồn thống nhất.

## Kiến trúc 3 phân hệ trong dự án

| Thư mục / Tệp | Cổng | Mô tả chức năng |
| :--- | :--- | :--- |
| [`backend/`](./backend) | `:3000` | Máy chủ **Node.js + Express RESTful API** (27 endpoints), xác thực JWT, trang tài liệu test API trực quan và Cơ sở dữ liệu nhúng **SQLite** (`smartstay.db` gồm 11 bảng). |
| [`admin-web/`](./admin-web) | `:3001` | Cổng **Web Quản trị Admin PMS** (10 phân mục: Tổng quan doanh thu, Sơ đồ 11 phòng & khóa PIN, Đơn đặt phòng, Đối soát Banking VietQR, Duyệt hủy đơn & Hoàn tiền, Sổ tạm trú CCCD, Voucher, Banner Phim/Nhạc/Game, Dịch vụ Minibar, Nhân sự & GPS). |
| [`SmartStayVN/`](./SmartStayVN) | `:8081` | Ứng dụng đa nền tảng **React Native + Expo SDK 58 + TypeScript + Redux Toolkit** chạy trên trình duyệt Web, iPhone (iOS) và Android. |
| [`HUONG_DAN_CAI_DAT_VA_CHAY_DU_AN.md`](./HUONG_DAN_CAI_DAT_VA_CHAY_DU_AN.md) | — | Hướng dẫn chi tiết cài đặt thư viện, bản đồ mã nguồn, tài khoản mẫu 3 vai trò và câu lệnh khởi chạy trên máy mới. |

## Khởi chạy nhanh (Yêu cầu Node.js `v22.5+` hoặc `v24 LTS`)

```powershell
# 1. Cài đặt thư viện lần đầu cho 3 phân hệ
cd backend; npm install; cd ..
cd admin-web; npm install; cd ..
cd SmartStayVN; npm install; cd ..

# 2. Mở 3 cửa sổ PowerShell khởi chạy đồng thời:
# Cửa sổ 1 (Backend API & SQLite - http://localhost:3000):
cd .\backend; node server.js

# Cửa sổ 2 (Cổng Quản trị Admin PMS - http://localhost:3001):
cd .\admin-web; node server.js

# Cửa sổ 3 (Ứng dụng Web & Mobile Expo - http://localhost:8081):
cd .\SmartStayVN; npx.cmd expo start -c
```

Xem đầy đủ danh sách tài khoản kiểm thử (`Admin`, `Staff`, `Customer`) và xử lý lỗi thường gặp tại **[HUONG_DAN_CAI_DAT_VA_CHAY_DU_AN.md](./HUONG_DAN_CAI_DAT_VA_CHAY_DU_AN.md)**.
