const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'smartstay_super_secret_jwt_key_2026';

// Khách sạn tọa độ chuẩn (Trường ĐH Sao Đỏ)
const HOTEL_COORDS = {
  latitude: 21.1098,
  longitude: 106.3986,
  allowedRadiusMeters: 100,
};

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Trang tài liệu & giao diện kiểm thử API trực quan (API Documentation & Explorer)
app.get(['/', '/api', '/api-docs'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Middleware xác thực JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Thiếu Token xác thực' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn' });
    }
    req.user = user;
    next();
  });
}

// Công thức Haversine đo khoảng cách mét
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// ==================== 1. AUTH API ====================
// Đăng nhập bằng Số điện thoại (hoặc Email) & Mật khẩu
app.post('/api/auth/login', (req, res) => {
  const { phone, email, password } = req.body;
  const loginIdentifier = phone || email || req.body.username;
  if (!loginIdentifier || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp số điện thoại và mật khẩu' });
  }

  // Chuẩn hóa số điện thoại: loại bỏ dấu chấm, khoảng trắng, dấu gạch nối
  const cleanId = String(loginIdentifier).replace(/[\s\.\-]/g, '');

  const user = db.prepare(`
    SELECT * FROM users 
    WHERE (
      email = ? 
      OR phone = ? 
      OR REPLACE(REPLACE(REPLACE(phone, '.', ''), ' ', ''), '-', '') = ?
    ) AND password = ?
  `).get(loginIdentifier, loginIdentifier, cleanId, password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Số điện thoại hoặc mật khẩu không chính xác' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name, phone: user.phone },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const welcomeVoucher = db.prepare(`
    SELECT * FROM vouchers WHERE code = ?
  `).get(`BANMOI${cleanId.slice(-4)}`);

  return res.json({
    success: true,
    message: 'Đăng nhập thành công',
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      welcomeVoucher: welcomeVoucher || null,
    },
  });
});

// Đăng ký thành viên mới bằng Số điện thoại
app.post('/api/auth/register', (req, res) => {
  const { phone, name, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp số điện thoại và mật khẩu' });
  }

  const cleanPhone = String(phone).replace(/[\s\.\-]/g, '');
  const existing = db.prepare(`
    SELECT * FROM users 
    WHERE phone = ? OR REPLACE(REPLACE(REPLACE(phone, '.', ''), ' ', ''), '-', '') = ?
  `).get(phone, cleanPhone);

  if (existing) {
    return res.status(400).json({ success: false, message: 'Số điện thoại này đã được đăng ký tài khoản' });
  }

  const newId = `cust-${Date.now()}`;
  const userName = name?.trim() || `Khách hàng ${cleanPhone.slice(-4)}`;
  const userEmail = `${cleanPhone}@cathome.vn`;
  const avatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200';

  db.prepare(`
    INSERT INTO users (id, email, password, name, phone, role, avatar)
    VALUES (?, ?, ?, ?, ?, 'CUSTOMER', ?)
  `).run(newId, userEmail, password, userName, phone, avatar);

  // TỰ ĐỘNG SINH VOUCHER TẶNG BẠN MỚI CHO TỪNG TÀI KHOẢN (HẠN DÙNG ĐÚNG 2 TIẾNG KỂ TỪ KHI TẠO TÀI KHOẢN)
  const voucherCode = `BANMOI${cleanPhone.slice(-4)}`;
  // Hạn sử dụng: 2 tiếng (2 * 60 * 60 * 1000 ms) kể từ lúc tạo tài khoản
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  const voucherId = `vouch-new-${Date.now()}`;

  try {
    db.prepare(`
      INSERT OR REPLACE INTO vouchers (id, code, title, discount_type, discount_value, min_booking_amount, expires_at, is_active)
      VALUES (?, ?, ?, 'PERCENT', 20, 0, ?, 1)
    `).run(
      voucherId,
      voucherCode,
      `Quà Tặng Bạn Mới - Giảm 20% (Hạn dùng 2 tiếng)`,
      expiresAt
    );
  } catch (vErr) {
    console.error('Lỗi tạo voucher bạn mới:', vErr);
  }

  const welcomeVoucher = {
    id: voucherId,
    code: voucherCode,
    title: `Quà Tặng Bạn Mới - Giảm 20% (Hạn dùng 2 tiếng)`,
    discount_type: 'PERCENT',
    discount_value: 20,
    min_booking_amount: 0,
    expires_at: expiresAt,
    is_active: 1,
  };

  const newUser = {
    id: newId,
    name: userName,
    email: userEmail,
    phone,
    role: 'CUSTOMER',
    avatar,
    welcomeVoucher,
  };

  const token = jwt.sign(
    { id: newId, email: userEmail, role: 'CUSTOMER', name: userName, phone },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({
    success: true,
    message: `Đăng ký thành công! Bạn nhận được mã quà tặng ${voucherCode} (Giảm 20% trong 2 tiếng).`,
    token,
    user: newUser,
    welcomeVoucher,
  });
});

// ==================== 2. ROOMS CRUD API ====================
// GET /api/rooms - Danh sách phòng
app.get('/api/rooms', (req, res) => {
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY room_number ASC').all();
  const parsed = rooms.map((r) => ({
    ...r,
    images: JSON.parse(r.images || '[]'),
    amenities: JSON.parse(r.amenities || '[]'),
  }));
  res.json({ success: true, data: parsed });
});

// POST /api/rooms - Thêm phòng mới
app.post('/api/rooms', (req, res) => {
  const {
    roomNumber,
    name,
    type,
    pricePerNight,
    capacity,
    description,
    images,
    amenities,
    smartLockId,
    pinCode,
  } = req.body;

  const id = `room-${Date.now()}`;
  const code = pinCode || `${Math.floor(100000 + Math.random() * 900000)}`;

  try {
    const stmt = db.prepare(`
      INSERT INTO rooms (id, room_number, name, type, price_per_night, capacity, status, images, amenities, description, smart_lock_id, current_pin_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      roomNumber,
      name || `Phòng ${roomNumber}`,
      type || 'DELUXE',
      Number(pricePerNight) || 500000,
      Number(capacity) || 2,
      'AVAILABLE',
      JSON.stringify(images && images.length ? images : ['https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800']),
      JSON.stringify(amenities && amenities.length ? amenities : ['Wifi 5G', 'Điều hòa 2 chiều', 'Smart TV']),
      description || '',
      smartLockId || `LOCK-${roomNumber}`,
      code
    );

    res.status(201).json({ success: true, message: 'Thêm phòng thành công', roomId: id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/rooms/:id - Cập nhật toàn bộ thông tin phòng
app.put('/api/rooms/:id', (req, res) => {
  const { id } = req.params;
  const {
    roomNumber,
    name,
    type,
    pricePerNight,
    capacity,
    status,
    description,
    images,
    amenities,
    smartLockId,
    currentPinCode,
  } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phòng' });
    }

    db.prepare(`
      UPDATE rooms
      SET room_number = ?, name = ?, type = ?, price_per_night = ?, capacity = ?, status = ?,
          images = ?, amenities = ?, description = ?, smart_lock_id = ?, current_pin_code = ?
      WHERE id = ?
    `).run(
      roomNumber || existing.room_number,
      name || existing.name,
      type || existing.type,
      Number(pricePerNight) || existing.price_per_night,
      Number(capacity) || existing.capacity,
      status || existing.status,
      images ? JSON.stringify(images) : existing.images,
      amenities ? JSON.stringify(amenities) : existing.amenities,
      description !== undefined ? description : existing.description,
      smartLockId || existing.smart_lock_id,
      currentPinCode || existing.current_pin_code,
      id
    );

    res.json({ success: true, message: 'Cập nhật thông tin phòng thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/rooms/:id/status - Cập nhật nhanh trạng thái phòng
app.put('/api/rooms/:id/status', (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  try {
    db.prepare('UPDATE rooms SET status = ? WHERE id = ?').run(status, id);
    res.json({ success: true, message: 'Cập nhật trạng thái phòng thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/rooms/:id - Xóa phòng
app.delete('/api/rooms/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa phòng thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 3. BOOKINGS CRUD API ====================
// GET /api/bookings - Lấy danh sách đơn đặt phòng
app.get('/api/bookings', (req, res) => {
  const bookings = db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all();
  const parsed = bookings.map((b) => {
    let foodItems = [];
    try {
      foodItems = typeof b.food_items === 'string' ? JSON.parse(b.food_items || '[]') : (b.food_items || []);
    } catch (e) {
      foodItems = [];
    }
    return {
      ...b,
      id: b.id,
      bookingCode: b.booking_code,
      customerId: b.customer_id,
      customerName: b.customer_name,
      customerPhone: b.customer_phone,
      customerCccd: b.customer_cccd,
      cccdFrontPhoto: b.cccd_photo,
      cccdBackPhoto: b.cccd_back_photo,
      roomId: b.room_id,
      roomNumber: b.room_number,
      roomName: b.room_name,
      rentalType: b.rental_type,
      checkInTime: b.check_in_time,
      checkOutTime: b.check_out_time,
      checkInDate: b.check_in_date,
      checkOutDate: b.check_out_date,
      nights: b.nights,
      hours: b.hours,
      totalPrice: b.total_price,
      status: b.status,
      paymentStatus: b.payment_status,
      doorPinCode: b.door_pin_code,
      voucherCode: b.voucher_code,
      discountAmount: b.discount_amount ? Number(b.discount_amount) : 0,
      foodItems,
      dailyCleaning: Boolean(b.daily_cleaning),
      laundryService: Boolean(b.laundry_service),
      createdAt: b.created_at,
    };
  });
  res.json({ success: true, data: parsed });
});

// POST /api/bookings - Tạo đơn mới (Khách hoặc Admin tạo Walk-in)
app.post('/api/bookings', (req, res) => {
  const {
    customerId,
    customerName,
    customerPhone,
    customerCccd,
    cccdFrontPhoto,
    cccdBackPhoto,
    rentalType,
    checkInTime,
    checkOutTime,
    hours,
    roomId,
    roomNumber,
    roomName,
    checkInDate,
    checkOutDate,
    nights,
    totalPrice,
    paymentStatus,
    status,
    voucherCode,
    discountAmount,
    foodItems,
    dailyCleaning,
    laundryService,
  } = req.body;

  const id = req.body.id || `bk-${Date.now()}`;
  const bookingCode = req.body.bookingCode || `STAY-${Math.floor(10000 + Math.random() * 90000)}`;
  const pinCode = req.body.doorPinCode || `${Math.floor(100000 + Math.random() * 900000)}`;

  try {
    db.prepare(`
      INSERT INTO bookings (
        id, booking_code, customer_id, customer_name, customer_phone, customer_cccd,
        cccd_photo, cccd_back_photo, rental_type, check_in_time, check_out_time, hours,
        room_id, room_number, room_name, check_in_date, check_out_date, nights,
        total_price, status, payment_status, door_pin_code,
        voucher_code, discount_amount, food_items, daily_cleaning, laundry_service,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `).run(
      id,
      bookingCode,
      customerId || 'walk-in',
      customerName || 'Khách Vãng Lai',
      customerPhone || '',
      customerCccd || '',
      cccdFrontPhoto || '',
      cccdBackPhoto || '',
      rentalType || 'DAILY',
      checkInTime || '14:00',
      checkOutTime || '12:00',
      Number(hours) || 1,
      roomId,
      roomNumber,
      roomName || `Phòng ${roomNumber}`,
      checkInDate || new Date().toISOString().split('T')[0],
      checkOutDate || new Date().toISOString().split('T')[0],
      Number(nights) || 1,
      Number(totalPrice) || 0,
      status || 'PENDING_ID',
      paymentStatus || 'UNPAID',
      pinCode,
      voucherCode || '',
      Number(discountAmount) || 0,
      foodItems ? JSON.stringify(foodItems) : '[]',
      dailyCleaning ? 1 : 0,
      laundryService ? 1 : 0
    );

    // Cập nhật trạng thái phòng sang OCCUPIED nếu đơn đang hoạt động (trừ hủy)
    if (status !== 'CANCELLED') {
      db.prepare('UPDATE rooms SET status = ? WHERE id = ?').run('OCCUPIED', roomId);
    }

    res.status(201).json({
      success: true,
      message: 'Đặt phòng thành công, đang chờ nhân viên duyệt CCCD!',
      booking: { id, bookingCode, doorPinCode: pinCode, status: status || 'PENDING_ID' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id - Sửa thông tin đơn đặt phòng
app.put('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const {
    customerName,
    customerPhone,
    customerCccd,
    roomNumber,
    checkInDate,
    checkOutDate,
    nights,
    totalPrice,
    status,
    paymentStatus,
    doorPinCode,
  } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng' });
    }

    db.prepare(`
      UPDATE bookings
      SET customer_name = ?, customer_phone = ?, customer_cccd = ?, room_number = ?,
          check_in_date = ?, check_out_date = ?, nights = ?, total_price = ?,
          status = ?, payment_status = ?, door_pin_code = ?
      WHERE id = ?
    `).run(
      customerName || existing.customer_name,
      customerPhone || existing.customer_phone,
      customerCccd !== undefined ? customerCccd : existing.customer_cccd,
      roomNumber || existing.room_number,
      checkInDate || existing.check_in_date,
      checkOutDate || existing.check_out_date,
      nights !== undefined ? Number(nights) : existing.nights,
      totalPrice !== undefined ? Number(totalPrice) : existing.total_price,
      status || existing.status,
      paymentStatus || existing.payment_status,
      doorPinCode || existing.door_pin_code,
      id
    );

    res.json({ success: true, message: 'Cập nhật đơn đặt phòng thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/status - Cập nhật trạng thái đơn phòng (Khách hủy đơn / Trả phòng / Check-in)
app.put('/api/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, bookingCode, roomId } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, message: 'Thiếu trạng thái đơn đặt phòng' });
  }
  try {
    const existing = db
      .prepare('SELECT * FROM bookings WHERE id = ? OR booking_code = ?')
      .get(id, bookingCode || id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng' });
    }

    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, existing.id);

    const targetRoomId = roomId || existing.room_id;
    if (targetRoomId) {
      if (status === 'CANCELLED') {
        db.prepare("UPDATE rooms SET status = 'AVAILABLE' WHERE id = ?").run(targetRoomId);
      } else if (status === 'COMPLETED') {
        db.prepare("UPDATE rooms SET status = 'CLEANING' WHERE id = ?").run(targetRoomId);
      } else if (status === 'CHECKED_IN' || status === 'CONFIRMED') {
        db.prepare("UPDATE rooms SET status = 'OCCUPIED' WHERE id = ?").run(targetRoomId);
      }
    }

    res.json({
      success: true,
      message: `Đã cập nhật trạng thái đơn ${existing.booking_code} sang ${status}`,
      data: { id: existing.id, bookingCode: existing.booking_code, status },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/approve-cancel - Admin duyệt yêu cầu hủy đơn & xác nhận đã hoàn tiền
app.put('/api/bookings/:id/approve-cancel', (req, res) => {
  const { id } = req.params;
  const { bookingCode } = req.body || {};
  try {
    const existing = db
      .prepare('SELECT * FROM bookings WHERE id = ? OR booking_code = ?')
      .get(id, bookingCode || id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng' });
    }

    const nextPayStatus = existing.payment_status === 'UNPAID' ? 'UNPAID' : 'REFUNDED';
    db.prepare(
      "UPDATE bookings SET status = 'CANCELLED', payment_status = ?, door_pin_code = 'ĐÃ_HỦY' WHERE id = ?"
    ).run(nextPayStatus, existing.id);

    if (existing.room_id) {
      db.prepare("UPDATE rooms SET status = 'AVAILABLE' WHERE id = ?").run(existing.room_id);
    }

    res.json({
      success: true,
      message:
        nextPayStatus === 'REFUNDED'
          ? `Đã duyệt hủy đơn ${existing.booking_code} và xác nhận hoàn lại tiền cho khách!`
          : `Đã duyệt hủy đơn ${existing.booking_code} và mở lại phòng trống!`,
      data: {
        id: existing.id,
        bookingCode: existing.booking_code,
        status: 'CANCELLED',
        paymentStatus: nextPayStatus,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/payment - Chuyển đổi trạng thái Banking (PENDING, PAID, UNPAID, REFUNDED)
app.put('/api/bookings/:id/payment', (req, res) => {
  const { id } = req.params;
  const { paymentStatus, bookingCode } = req.body;
  if (!['PENDING', 'PAID', 'UNPAID', 'REFUNDED'].includes(paymentStatus)) {
    return res.status(400).json({
      success: false,
      message: 'Trạng thái thanh toán không hợp lệ (hợp lệ: PENDING, PAID, UNPAID, REFUNDED)',
    });
  }
  try {
    const existing = db.prepare('SELECT * FROM bookings WHERE id = ? OR booking_code = ?').get(id, bookingCode || id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng' });
    }

    let pin = existing.door_pin_code;
    let newStatus = existing.status;
    if (paymentStatus === 'PAID') {
      if (!pin || pin === 'CHỜ_THANH_TOÁN' || pin.length < 4) {
        pin = Math.floor(100000 + Math.random() * 900000).toString();
      }
      if (newStatus === 'PENDING' || newStatus === 'AWAITING_PAYMENT' || newStatus === 'PENDING_ID') {
        newStatus = 'CONFIRMED';
      }
    }

    db.prepare('UPDATE bookings SET payment_status = ?, door_pin_code = ?, status = ? WHERE id = ?')
      .run(paymentStatus, pin, newStatus, existing.id);

    res.json({
      success: true,
      message: `Đã chuyển trạng thái thanh toán sang: ${paymentStatus}`,
      data: { id, paymentStatus, doorPinCode: pin, status: newStatus },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/approve-cccd - Duyệt hồ sơ CCCD của khách
app.put('/api/bookings/:id/approve-cccd', (req, res) => {
  const { id } = req.params;
  try {
    const existing = db.prepare('SELECT * FROM bookings WHERE id = ? OR booking_code = ?').get(id, id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt phòng' });
    }
    db.prepare("UPDATE bookings SET status = 'AWAITING_PAYMENT' WHERE id = ?").run(existing.id);
    res.json({ success: true, message: 'Đã duyệt CCCD thành công. Khách hàng đã có thể mở mã QR thanh toán!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== PAYMENT CHANNELS API (CRUD) ====================
// GET /api/payment-channels - Lấy danh sách tài khoản chuyển khoản & kênh hỗ trợ
app.get('/api/payment-channels', (req, res) => {
  try {
    const channels = db.prepare('SELECT * FROM payment_channels ORDER BY rowid ASC').all();
    res.json({ success: true, data: channels });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/payment-channels - Thêm tài khoản / kênh mới
app.post('/api/payment-channels', (req, res) => {
  const { type, title, badge, account_name, account_number, email, qr_image, qr_label, color_theme } = req.body;
  const id = `chan-${Date.now()}`;
  try {
    db.prepare(`
      INSERT INTO payment_channels (id, type, title, badge, account_name, account_number, email, qr_image, qr_label, color_theme)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      type || 'BANK',
      title || 'Tài khoản thanh toán mới',
      badge || (type === 'SUPPORT' ? 'Kênh Hỗ Trợ Khách Hàng 24/24' : 'Tài Khoản Nhận Chuyển Khoản'),
      account_name || '',
      account_number || '',
      email || '',
      qr_image || '/admin_vietcombank_qr.jpg',
      qr_label || (type === 'SUPPORT' ? 'Zalo Admin 24/24' : 'Vietcombank VietQR'),
      color_theme || (type === 'SUPPORT' ? 'pink' : 'emerald')
    );
    res.status(201).json({ success: true, message: 'Thêm kênh mới thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/payment-channels/:id - Sửa tài khoản / kênh
app.put('/api/payment-channels/:id', (req, res) => {
  const { id } = req.params;
  const { type, title, badge, account_name, account_number, email, qr_image, qr_label, color_theme } = req.body;
  try {
    const existing = db.prepare('SELECT * FROM payment_channels WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy kênh' });
    }
    db.prepare(`
      UPDATE payment_channels
      SET type = ?, title = ?, badge = ?, account_name = ?, account_number = ?, email = ?, qr_image = ?, qr_label = ?, color_theme = ?
      WHERE id = ?
    `).run(
      type || existing.type,
      title || existing.title,
      badge || existing.badge,
      account_name !== undefined ? account_name : existing.account_name,
      account_number !== undefined ? account_number : existing.account_number,
      email !== undefined ? email : existing.email,
      qr_image || existing.qr_image,
      qr_label || existing.qr_label,
      color_theme || existing.color_theme,
      id
    );
    res.json({ success: true, message: 'Cập nhật kênh thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/payment-channels/:id - Xóa tài khoản / kênh
app.delete('/api/payment-channels/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM payment_channels WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa kênh thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== ENTERTAINMENT BANNERS API (CRUD) ====================
// GET /api/banners - Lấy danh sách banner phim/nhạc/game
app.get('/api/banners', (req, res) => {
  try {
    const banners = db.prepare('SELECT * FROM entertainment_banners ORDER BY rowid ASC').all();
    res.json({ success: true, data: banners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/banners - Thêm banner mới
app.post('/api/banners', (req, res) => {
  const { title, category, tag, description, image_url, rating } = req.body;
  const id = `ban-${Date.now()}`;
  try {
    db.prepare(`
      INSERT INTO entertainment_banners (id, title, category, tag, description, image_url, rating, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `).run(
      id,
      title || 'Tên phim / nhạc / game',
      category || 'Phim Bom Tấn',
      tag || 'Netflix 200"',
      description || '',
      image_url || 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=800',
      rating || '9.8/10'
    );
    res.status(201).json({ success: true, message: 'Thêm banner giải trí mới thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/banners/:id - Sửa banner
app.put('/api/banners/:id', (req, res) => {
  const { id } = req.params;
  const { title, category, tag, description, image_url, rating } = req.body;
  try {
    const existing = db.prepare('SELECT * FROM entertainment_banners WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy banner' });
    }
    db.prepare(`
      UPDATE entertainment_banners
      SET title = ?, category = ?, tag = ?, description = ?, image_url = ?, rating = ?
      WHERE id = ?
    `).run(
      title || existing.title,
      category || existing.category,
      tag || existing.tag,
      description !== undefined ? description : existing.description,
      image_url || existing.image_url,
      rating || existing.rating,
      id
    );
    res.json({ success: true, message: 'Cập nhật banner thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/banners/:id - Xóa banner
app.delete('/api/banners/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM entertainment_banners WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa banner thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== REVIEWS API (ĐÁNH GIÁ KHÁCH HÀNG) ====================
// GET /api/reviews - Lấy danh sách đánh giá
app.get('/api/reviews', (req, res) => {
  try {
    const reviews = db.prepare('SELECT * FROM reviews ORDER BY rowid DESC').all();
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/reviews - Gửi đánh giá mới
app.post('/api/reviews', (req, res) => {
  const { name, role, stars, comment, avatar } = req.body;
  if (!comment || !name) {
    return res.status(400).json({ success: false, message: 'Vui lòng cung cấp họ tên và nội dung đánh giá' });
  }
  const id = `rev-${Date.now()}`;
  const date = 'Vừa xong';
  const created_at = new Date().toISOString();
  try {
    db.prepare(`
      INSERT INTO reviews (id, name, role, stars, date, avatar, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      role || 'Khách lưu trú CatHome',
      stars || 5,
      date,
      avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      comment,
      created_at
    );

    const newRev = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
    res.status(201).json({ success: true, data: newRev });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/checkin - Self Check-in nộp CCCD
app.put('/api/bookings/:id/checkin', (req, res) => {
  const { cccdNumber, photoUri, bookingCode } = req.body;
  const { id } = req.params;

  try {
    db.prepare(`
      UPDATE bookings
      SET customer_cccd = ?, cccd_photo = ?, status = 'CHECKED_IN'
      WHERE id = ? OR booking_code = ?
    `).run(cccdNumber, photoUri, id, bookingCode || id);

    res.json({ success: true, message: 'Hoàn tất thủ tục Self Check-in' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/bookings/:id - Xóa đơn đặt phòng
app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM bookings WHERE id = ? OR booking_code = ?').run(id, id);
    res.json({ success: true, message: 'Đã xóa đơn đặt phòng' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 4. SERVICES CRUD API ====================
// GET /api/services
app.get('/api/services', (req, res) => {
  const services = db.prepare('SELECT * FROM services ORDER BY category ASC, price ASC').all();
  res.json({ success: true, data: services });
});

// POST /api/services
app.post('/api/services', (req, res) => {
  const { name, category, price, unit, description, isActive } = req.body;
  const id = `srv-${Date.now()}`;

  try {
    db.prepare(`
      INSERT INTO services (id, name, category, price, unit, description, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      category || 'TIEN_ICH',
      Number(price) || 0,
      unit || 'lần',
      description || '',
      isActive !== undefined ? (isActive ? 1 : 0) : 1
    );

    res.status(201).json({ success: true, message: 'Thêm dịch vụ thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/services/:id
app.put('/api/services/:id', (req, res) => {
  const { id } = req.params;
  const { name, category, price, unit, description, isActive } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dịch vụ' });
    }

    db.prepare(`
      UPDATE services
      SET name = ?, category = ?, price = ?, unit = ?, description = ?, is_active = ?
      WHERE id = ?
    `).run(
      name || existing.name,
      category || existing.category,
      price !== undefined ? Number(price) : existing.price,
      unit || existing.unit,
      description !== undefined ? description : existing.description,
      isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
      id
    );

    res.json({ success: true, message: 'Cập nhật dịch vụ thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/services/:id
app.delete('/api/services/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa dịch vụ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 5. USERS & STAFF CRUD API ====================
// GET /api/users
app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT id, email, name, phone, role, avatar FROM users ORDER BY role DESC').all();
  res.json({ success: true, data: users });
});

// POST /api/users
app.post('/api/users', (req, res) => {
  const { email, password, name, phone, role, avatar } = req.body;
  const id = `usr-${Date.now()}`;

  try {
    db.prepare(`
      INSERT INTO users (id, email, password, name, phone, role, avatar)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      email,
      password || '123456',
      name,
      phone || '',
      role || 'STAFF',
      avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'
    );

    res.status(201).json({ success: true, message: 'Thêm tài khoản thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { email, password, name, phone, role, avatar } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    db.prepare(`
      UPDATE users
      SET email = ?, password = ?, name = ?, phone = ?, role = ?, avatar = ?
      WHERE id = ?
    `).run(
      email || existing.email,
      password || existing.password,
      name || existing.name,
      phone !== undefined ? phone : existing.phone,
      role || existing.role,
      avatar || existing.avatar,
      id
    );

    res.json({ success: true, message: 'Cập nhật tài khoản thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/:id
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa người dùng' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 6. TASKS (HOUSEKEEPING) CRUD API ====================
// GET /api/tasks
app.get('/api/tasks', (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all();
  res.json({ success: true, data: tasks });
});

// POST /api/tasks
app.post('/api/tasks', (req, res) => {
  const { roomId, roomNumber, staffId, staffName, taskType, priority, notes } = req.body;
  const id = `tsk-${Date.now()}`;

  try {
    db.prepare(`
      INSERT INTO tasks (id, room_id, room_number, staff_id, staff_name, task_type, priority, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    `).run(
      id,
      roomId,
      roomNumber,
      staffId,
      staffName,
      taskType || 'DỌN BUỒNG PHÒNG',
      priority || 'TRUNG_BINH',
      'CHO_XU_LY',
      notes || ''
    );

    res.status(201).json({ success: true, message: 'Giao việc thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/tasks/:id
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status, staffId, staffName, priority, notes } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy công việc' });
    }

    db.prepare(`
      UPDATE tasks
      SET status = ?, staff_id = ?, staff_name = ?, priority = ?, notes = ?
      WHERE id = ?
    `).run(
      status || existing.status,
      staffId || existing.staff_id,
      staffName || existing.staff_name,
      priority || existing.priority,
      notes !== undefined ? notes : existing.notes,
      id
    );

    // Nếu task dọn phòng hoàn thành, cập nhật trạng thái phòng sang AVAILABLE
    if (status === 'HOAN_THANH' && existing.room_id) {
      db.prepare("UPDATE rooms SET status = 'AVAILABLE' WHERE id = ?").run(existing.room_id);
    }

    res.json({ success: true, message: 'Cập nhật công việc thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/tasks/:id
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa công việc' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 7. VOUCHERS CRUD API ====================
// GET /api/vouchers
app.get('/api/vouchers', (req, res) => {
  const vouchers = db.prepare('SELECT * FROM vouchers ORDER BY expires_at DESC').all();
  res.json({ success: true, data: vouchers });
});

// POST /api/vouchers
app.post('/api/vouchers', (req, res) => {
  const { code, title, discountType, discountValue, minBookingAmount, expiresAt, isActive } = req.body;
  const id = `vouch-${Date.now()}`;

  try {
    db.prepare(`
      INSERT INTO vouchers (id, code, title, discount_type, discount_value, min_booking_amount, expires_at, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      code.toUpperCase(),
      title || code,
      discountType || 'PERCENT',
      Number(discountValue) || 10,
      Number(minBookingAmount) || 0,
      expiresAt || '2026-12-31',
      isActive !== undefined ? (isActive ? 1 : 0) : 1
    );

    res.status(201).json({ success: true, message: 'Thêm voucher thành công', id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/vouchers/:id
app.put('/api/vouchers/:id', (req, res) => {
  const { id } = req.params;
  const { code, title, discountType, discountValue, minBookingAmount, expiresAt, isActive } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM vouchers WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy voucher' });
    }

    db.prepare(`
      UPDATE vouchers
      SET code = ?, title = ?, discount_type = ?, discount_value = ?, min_booking_amount = ?, expires_at = ?, is_active = ?
      WHERE id = ?
    `).run(
      code ? code.toUpperCase() : existing.code,
      title || existing.title,
      discountType || existing.discount_type,
      discountValue !== undefined ? Number(discountValue) : existing.discount_value,
      minBookingAmount !== undefined ? Number(minBookingAmount) : existing.min_booking_amount,
      expiresAt || existing.expires_at,
      isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
      id
    );

    res.json({ success: true, message: 'Cập nhật voucher thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/vouchers/:id
app.delete('/api/vouchers/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM vouchers WHERE id = ?').run(id);
    res.json({ success: true, message: 'Đã xóa voucher' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 8. HOTEL SETTINGS API ====================
// GET /api/settings
app.get('/api/settings', (req, res) => {
  const rows = db.prepare('SELECT * FROM hotel_settings').all();
  const settingsObj = {};
  rows.forEach((r) => {
    settingsObj[r.key] = r.value;
  });
  res.json({ success: true, data: settingsObj });
});

// PUT /api/settings
app.put('/api/settings', (req, res) => {
  const settings = req.body;
  try {
    const upsert = db.prepare(`
      INSERT INTO hotel_settings (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);

    for (const [key, val] of Object.entries(settings)) {
      upsert.run(key, String(val));
    }

    res.json({ success: true, message: 'Lưu cài đặt thành công' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== 9. ATTENDANCE GPS API ====================
app.get('/api/attendance', (req, res) => {
  const list = db.prepare('SELECT * FROM attendances ORDER BY check_in_time DESC').all();
  res.json({ success: true, data: list });
});

app.post('/api/attendance', (req, res) => {
  const { staffId, staffName, latitude, longitude, shift } = req.body;

  const distance = calculateDistance(
    latitude,
    longitude,
    HOTEL_COORDS.latitude,
    HOTEL_COORDS.longitude
  );

  const isAllowed = distance <= HOTEL_COORDS.allowedRadiusMeters;

  if (!isAllowed) {
    return res.status(400).json({
      success: false,
      message: `Khoảng cách ${distance}m vượt quá bán kính cho phép (${HOTEL_COORDS.allowedRadiusMeters}m)`,
      distanceMeters: distance,
    });
  }

  const id = `att-${Date.now()}`;
  const now = new Date();
  const status = now.getHours() >= 9 ? 'LATE' : 'ON_TIME';

  db.prepare(`
    INSERT INTO attendances (id, staff_id, staff_name, check_in_time, latitude, longitude, distance_meters, status, shift)
    VALUES (?, ?, ?, datetime('now', 'localtime'), ?, ?, ?, ?, ?)
  `).run(id, staffId, staffName, latitude, longitude, distance, status, shift || 'Sáng');

  res.json({
    success: true,
    message: 'Chấm công thành công',
    record: { id, staffName, distanceMeters: distance, status },
  });
});

// ==================== 10. VIETQR PAYMENT WEBHOOK ====================
app.post('/api/webhook/vietqr', (req, res) => {
  const { content, amount } = req.body;
  console.log(`[VietQR Webhook] Nhận biến động số dư: +${amount} VNĐ - Nội dung: "${content}"`);

  const match = content && content.match(/STAY-\d+/i);
  if (match) {
    const bookingCode = match[0].toUpperCase();
    const result = db.prepare("UPDATE bookings SET payment_status = 'PAID' WHERE booking_code = ?").run(bookingCode);
    console.log(`[VietQR Webhook] Đã tự động duyệt thanh toán cho đơn: ${bookingCode}`);
    return res.json({ success: true, message: `Đã xác nhận thanh toán cho ${bookingCode}` });
  }

  res.json({ success: true, message: 'Đã nhận webhook' });
});

// Khởi chạy server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 SmartStay RESTful API Server đang chạy tại:`);
  console.log(`👉 Local: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
