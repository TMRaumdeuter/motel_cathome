# SmartStayVN - Hệ Thống Quản Lý & Tự Động Hóa Vận Hành Khách Sạn / Homestay

> **Đề tài lớn:** Phát triển ứng dụng di động đa nền tảng  
> **Nền tảng:** React Native (Expo) + TypeScript + Redux Toolkit  
> **Đối tượng áp dụng:** Homestay, Boutique Hotel, Căn hộ dịch vụ tại Việt Nam

---

## 🌟 1. Điểm nổi bật & Tính thực tiễn tại Việt Nam

1. **Thanh toán VietQR Động (NAPAS 24/7):**
   * Tự động sinh mã QR ngân hàng kèm số tài khoản, tên chủ hộ và đúng số tiền/nội dung `THANH TOAN STAY-xxxxx`.
2. **Self Check-in Không Chạm & Khai báo Tạm trú:**
   * Khách hàng tự chụp ảnh mặt trước CCCD bằng camera hoặc tải từ thư viện ảnh (`expo-image-picker`).
   * Tự động kích hoạt mã số mở khóa cửa thông minh (Smart Lock Passcode).
   * Cung cấp màn hình **Sổ khai báo tạm trú** cho chủ nhà để nộp cổng Dịch vụ công theo quy định của Bộ Công An.
3. **Chấm công Nhân viên bằng GPS Geofencing (Bán kính 100m):**
   * Sử dụng `expo-location` tính khoảng cách thực tế giữa điện thoại và cơ sở khách sạn bằng thuật toán **Haversine**.
   * Chỉ cho phép bấm "Chấm công vào ca" khi nhân viên đứng trong phạm vi **100 mét**. Có chế độ chuyển đổi Giả lập phục vụ trình diễn và bảo vệ đồ án.
4. **Quét mã QR Check-in bằng Camera (`expo-camera`):**
   * Nhân viên/Lễ tân mở camera quét mã QR trên vé đặt phòng để hoàn tất thủ tục nhận phòng tức thì.
5. **Chuyển đổi linh hoạt 3 Vai trò (Role Switcher):**
   * Hỗ trợ chuyển đổi nhanh giữa: **Khách hàng (Customer)**, **Nhân viên buồng phòng (Staff)** và **Quản lý (Admin)** ngay tại màn hình Hồ sơ để hội đồng chấm thi dễ dàng khảo sát toàn bộ chức năng.

---

## 📁 2. Cấu trúc thư mục mã nguồn

```text
SmartStayVN/
├── App.tsx                    # Điểm khởi động ứng dụng (Provider Store & SafeArea)
├── app.json                   # Cấu hình quyền Camera, GPS, Thư viện ảnh
├── src/
│   ├── types/                 # Định nghĩa kiểu dữ liệu TypeScript (User, Room, Booking...)
│   ├── constants/             # Cấu hình khách sạn, VietQR, Theme màu sắc, Mock Data
│   ├── redux/                 # Redux Toolkit (Store, Auth, Room, Booking, Attendance)
│   ├── services/              # Dịch vụ VietQR, AsyncStorage
│   ├── utils/                 # Thuật toán Haversine đo GPS, định dạng tiền VND
│   ├── components/            # RoomCard, StatusBadge, CustomButton, VietQrModal
│   ├── navigation/            # AppNavigator (Bottom Tabs thích ứng vai trò + Stack)
│   └── screens/
│       ├── customer/          # HomeScreen, RoomDetailScreen, MyBookings, SelfCheckIn
│       ├── staff/             # StaffRoomList, StaffGpsAttendance, QrScannerScreen
│       ├── admin/             # AdminDashboard, AdminManageRooms, AdminGuestManifest
│       └── ProfileScreen.tsx  # Màn hình cá nhân & chuyển đổi vai trò
```

---

## 🚀 3. Hướng dẫn chạy ứng dụng

```bash
# 1. Di chuyển vào thư mục dự án
cd SmartStayVN

# 2. Khởi động máy chủ Expo
npx expo start
```

* **Chạy trên điện thoại thật:** Mở ứng dụng **Expo Go** trên Android/iOS và quét mã QR trên màn hình Terminal.
* **Chạy trên máy ảo Android:** Nhấn phím `a`.
* **Chạy trên trình duyệt Web:** Nhấn phím `w`.

