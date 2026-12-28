# HƯỚNG DẪN CÀI ĐẶT, CẤU TRÚC THƯ MỤC VÀ KHỞI CHẠY DỰ ÁN CATHOME (SMARTSTAYVN)

Tài liệu này hướng dẫn chi tiết từng bước từ lúc **giải nén thư mục dự án trên một máy tính mới** cho đến khi chạy hoàn chỉnh cả **Backend API, Cơ sở dữ liệu SQLite, Web Quản trị Admin và Ứng dụng Web / Di động (iOS & Android)**.

---

## 1. Phần mềm cần cài đặt trước trên máy tính

Trước khi chạy dự án, máy tính chỉ cần cài đặt:

1. **Node.js phiên bản `v22.5.0` trở lên (Khuyên dùng bản `v22 LTS` hoặc `v24 LTS` mới nhất):**
   - Tải tại: https://nodejs.org/
   - *Lưu ý quan trọng:* Backend sử dụng mô-đun cơ sở dữ liệu **`node:sqlite`** tích hợp sẵn trong nhân Node.js đời mới nên **không cần cài đặt thêm** MySQL, SQL Server hay XAMPP.
   - Kiểm tra sau khi cài bằng lệnh:
     ```powershell
     node -v
     npm -v
     ```
2. **Trình duyệt Web:** Google Chrome hoặc Microsoft Edge.
3. **Ứng dụng trên điện thoại (nếu muốn chạy trên máy thật iOS / Android):**
   - Tải ứng dụng **Expo Go** miễn phí trên **App Store (iPhone/iPad)** hoặc **Google Play (Android)**.

---

## 2. Bản đồ cấu trúc dự án (Các thành phần nằm ở đâu?)

Sau khi giải nén, thư mục gốc của dự án gồm **3 phân hệ độc lập** và tệp chạy tự động:

```text
De_tai_da_nen/
├── CHAY_TOAN_BO_HE_THONG.bat          # Tệp chạy nhanh toàn bộ 3 máy chủ bằng 1 cú nháy đúp
├── HUONG_DAN_CAI_DAT_VA_CHAY_DU_AN.md # Tài liệu hướng dẫn này
│
├── backend/                           # [PHÂN HỆ 1] MÁY CHỦ RESTful API & CƠ SỞ DỮ LIỆU (:3000)
│   ├── server.js                      # Nơi chứa toàn bộ 27 RESTful API + trang tài liệu API trực quan
│   ├── db.js                          # Khởi tạo cấu trúc 11 bảng SQLite & tự động nạp dữ liệu mẫu (Seed)
│   ├── smartstay.db                   # Tệp Cơ sở dữ liệu SQLite vật lý lưu toàn bộ dữ liệu thực tế
│   └── package.json                   # Khai báo thư viện Backend (express, cors, jsonwebtoken)
│
├── admin-web/                         # [PHÂN HỆ 2] CỔNG WEB QUẢN TRỊ ADMIN PMS (:3001)
│   ├── server.js                      # Máy chủ Express phục vụ giao diện Web Quản trị tại cổng 3001
│   ├── public/
│   │   ├── index.html                 # Toàn bộ giao diện Đăng nhập Admin/Staff & 10 phân mục quản trị PMS
│   │   ├── admin_vietcombank_qr.jpg   # Ảnh mã QR thanh toán ngân hàng Vietcombank chính thức
│   │   └── admin_zalo_qr.jpg          # Ảnh mã QR kênh hỗ trợ khách hàng Zalo 24/7
│   └── package.json                   # Khai báo thư viện Web Admin
│
└── SmartStayVN/                       # [PHÂN HỆ 3] ỨNG DỤNG ĐA NỀN TẢNG REACT NATIVE + EXPO (:8081)
    ├── App.tsx                        # Điểm nhập gốc (bọc Redux Provider, SafeAreaProvider, Web Alert)
    ├── package.json                   # Khai báo thư viện Expo SDK 58, React Native, Redux, Navigation
    └── src/
        ├── constants/
        │   ├── apiConfig.ts           # Nơi cấu hình & tự động nhận diện IP máy chủ gọi về API (:3000)
        │   ├── hotelConfig.ts         # Thông tin cấu hình mặc định của Homestay & Ngân hàng
        │   └── mockData.ts            # Dữ liệu dự phòng khi mất kết nối mạng (Offline fallback)
        ├── navigation/
        │   └── AppNavigator.tsx       # Điều hướng Stack & thanh Bottom Tabs tự đổi theo vai trò đăng nhập
        ├── redux/
        │   ├── store.ts               # Kho quản lý trạng thái tập trung Redux Toolkit
        │   └── slices/                # 4 Slice: authSlice, roomSlice, bookingSlice, attendanceSlice
        ├── components/                # Các Component dùng chung (AuthModal, RoomCard, VietQrModal, DidiNavbar...)
        ├── screens/
        │   ├── customer/              # Giao diện Khách hàng (HomeScreen, RoomDetailScreen, MyBookingsScreen, SelfCheckInScreen, RoomGuideScreen)
        │   ├── staff/                 # Giao diện Nhân viên (StaffRoomListScreen, StaffGpsAttendanceScreen, QrScannerScreen)
        │   ├── admin/                 # Giao diện Quản trị trên App di động
        │   └── ProfileScreen.tsx      # Màn hình Hồ sơ tài khoản & Kho Voucher dùng chung
        └── utils/
            ├── formatters.ts          # Định dạng tiền tệ VNĐ & nhãn trạng thái phòng/đơn đặt phòng
            └── geoUtils.ts            # Công thức Haversine tính khoảng cách vệ tinh GPS chấm công <= 100m
```

---

## 3. Cài đặt thư viện lần đầu sau khi giải nén

> **Mẹo khi nén dự án gửi đi:** Bạn nên xóa 3 thư mục `node_modules` ở trong `backend`, `admin-web` và `SmartStayVN` để file `.zip` siêu nhẹ (chỉ vài MB). Khi giải nén sang máy mới, mở **PowerShell** hoặc **CMD** ngay tại thư mục gốc vừa giải nén và chạy lần lượt 3 khối lệnh dưới đây để tải lại thư viện:

### Bước 3.1. Cài đặt thư viện cho Backend API
```powershell
cd backend
npm install
cd ..
```

### Bước 3.2. Cài đặt thư viện cho Cổng Web Quản trị Admin
```powershell
cd admin-web
npm install
cd ..
```

### Bước 3.3. Cài đặt thư viện cho Ứng dụng đa nền tảng SmartStayVN
```powershell
cd SmartStayVN
npm install
cd ..
```

*(Chỉ cần chạy `npm install` **một lần duy nhất** sau khi giải nén).*

---

## 4. Câu lệnh khởi chạy hệ thống

Bạn có thể chọn **1 trong 2 cách** dưới đây:

### Cách 1: Chạy tự động bằng 1 cú nháy đúp chuột (Nhanh nhất trên Windows)
- Mở thư mục gốc dự án và nháy đúp vào tệp **`CHAY_TOAN_BO_HE_THONG.bat`**.
- Kịch bản sẽ tự động bật đủ 3 cửa sổ máy chủ tại các cổng `:3000`, `:3001` và `:8081`.

### Cách 2: Mở 3 cửa sổ PowerShell (hoặc Terminal trong VS Code) chạy thủ công

- **Cửa sổ PowerShell 1 — Chạy Backend API & SQLite (`:3000`):**
  ```powershell
  cd .\backend
  node server.js
  ```

- **Cửa sổ PowerShell 2 — Chạy Web Quản trị Admin (`:3001`):**
  ```powershell
  cd .\admin-web
  node server.js
  ```

- **Cửa sổ PowerShell 3 — Chạy Ứng dụng Khách hàng Web & Mobile (`:8081`):**
  ```powershell
  cd .\SmartStayVN
  npx.cmd expo start -c
  ```
  *(Lưu ý: Dùng `npx.cmd` thay vì `npx` để tránh lỗi Windows PowerShell chặn quyền thực thi script `.ps1`. Sau khi mã QR hiện lên, nhấn phím **`w`** trên bàn phím để mở ngay bản Web trên máy tính).*

---

## 5. Địa chỉ truy cập trên trình duyệt & điện thoại

Sau khi 3 cửa sổ báo khởi động thành công:

| Thành phần | Địa chỉ truy cập / Cách mở | Chức năng chính |
| :--- | :--- | :--- |
| **1. Trang Tài liệu & Test API** | http://localhost:3000 | Xem trực quan và bấm test trực tiếp 27 RESTful API & số liệu SQLite. |
| **2. Cổng Quản trị Admin PMS** | http://localhost:3001 | Đăng nhập Quản trị viên / Nhân viên, quản lý 10 tab (Phòng, Đơn, Banking, Duyệt hủy & Hoàn tiền, CCCD, Voucher, Banner...). |
| **3. Web Đặt phòng Khách hàng** | http://localhost:8081 | Trang chủ xem phòng IMAX 200", lọc phòng, áp Voucher 2h, đặt đồ ăn, thanh toán VietQR, nhận mã PIN, hủy đơn. |
| **4. App Di động (iOS / Android)** | Mở **Expo Go** quét mã QR ở cửa sổ số 3 | Kết nối máy tính và điện thoại vào **cùng 1 mạng Wi-Fi** (hoặc phát 4G Hotspot từ điện thoại cho máy tính). |

> **Lưu ý riêng cho iPhone (iOS):** Nếu Expo Go trên iPhone báo cần đăng nhập cùng tài khoản Expo CLI, mở thêm 1 cửa sổ PowerShell trong thư mục `SmartStayVN`, chạy lệnh `npx.cmd expo login` và đăng nhập đúng tài khoản đang dùng trên ứng dụng Expo Go của điện thoại (hoặc đăng xuất tài khoản khỏi app Expo Go trên iPhone rồi quét lại bằng Camera).

---

## 6. Danh sách tài khoản đăng nhập kiểm thử

Mật khẩu chung cho tất cả tài khoản mẫu là: **`123456`**

| Vai trò | Tài khoản (Email hoặc Số điện thoại) | Mật khẩu | Nơi đăng nhập |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@smartstay.vn` hoặc `0909.888.999` (`0909888999`) | `123456` | Cổng Admin `http://localhost:3001` hoặc trên App `:8081` |
| **Nhân viên vận hành (Staff)** | `mai.staff@smartstay.vn` hoặc `0987.654.321` (`0987654321`) | `123456` | Cổng Admin `http://localhost:3001` hoặc trên App `:8081` (mở tab Buồng phòng & Chấm công GPS) |
| **Khách hàng thành viên** | `an.nguyen@gmail.com` hoặc `0912.345.678` (`0912345678`) — hoặc bấm **Đăng ký** tạo SĐT mới để nhận **Voucher Bạn Mới -20% hạn 2 tiếng** | `123456` | Web/App Khách hàng `http://localhost:8081` |

---

## 7. Cách làm mới Cơ sở dữ liệu & Xử lý lỗi thường gặp

1. **Muốn khôi phục toàn bộ Cơ sở dữ liệu về trạng thái mẫu ban đầu:**
   - Tắt cửa sổ Backend (`Ctrl + C`), xóa tệp **`backend/smartstay.db`**, sau đó chạy lại `node server.js`. Tệp `backend/db.js` sẽ tự động tạo mới lại tệp `smartstay.db` với đầy đủ 11 bảng và dữ liệu mẫu chuẩn.
2. **Lỗi `Cannot find module 'node:sqlite'` khi chạy `backend`:**
   - Do máy tính đang cài bản Node.js cũ (như Node 18 hoặc Node 20). Hãy tải và cài đè bản **Node.js v22.5+ hoặc v24 LTS** từ https://nodejs.org/ rồi mở lại PowerShell.
3. **Lỗi `running scripts is disabled on this system (npx.ps1)` trên PowerShell:**
   - Thay chữ `npx` bằng **`npx.cmd`** (ví dụ: `npx.cmd expo start -c`), hoặc chạy lệnh trong **CMD (Command Prompt)**.
4. **Điện thoại quét mã QR mở được App nhưng không tải được dữ liệu từ Backend `:3000`:**
   - Tệp `SmartStayVN/src/constants/apiConfig.ts` đã tự động lấy IP LAN từ Metro Bundler. Nếu vẫn bị chặn, hãy vào **Windows Defender Firewall** cho phép `Node.js JavaScript Runtime` qua mạng **Private/Public**, hoặc kết nối máy tính trực tiếp vào điểm phát sóng cá nhân (Hotspot) của điện thoại rồi chạy lại `npx.cmd expo start -c`.
