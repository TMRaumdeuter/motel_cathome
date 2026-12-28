const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const dbPath = path.join(__dirname, 'smartstay.db');
const db = new DatabaseSync(dbPath);

// Khởi tạo và thiết lập cấu trúc cơ sở dữ liệu
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password TEXT,
      name TEXT,
      phone TEXT,
      role TEXT,
      avatar TEXT
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      room_number TEXT UNIQUE,
      name TEXT,
      type TEXT,
      price_per_night INTEGER,
      capacity INTEGER,
      status TEXT,
      images TEXT,
      amenities TEXT,
      description TEXT,
      smart_lock_id TEXT,
      current_pin_code TEXT
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT UNIQUE,
      customer_id TEXT,
      customer_name TEXT,
      customer_phone TEXT,
      customer_cccd TEXT,
      cccd_photo TEXT,
      room_id TEXT,
      room_number TEXT,
      room_name TEXT,
      check_in_date TEXT,
      check_out_date TEXT,
      nights INTEGER,
      total_price INTEGER,
      status TEXT,
      payment_status TEXT,
      door_pin_code TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS attendances (
      id TEXT PRIMARY KEY,
      staff_id TEXT,
      staff_name TEXT,
      check_in_time TEXT,
      latitude REAL,
      longitude REAL,
      distance_meters INTEGER,
      status TEXT,
      shift TEXT
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT,
      category TEXT,
      price INTEGER,
      unit TEXT,
      description TEXT,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS vouchers (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE,
      title TEXT,
      discount_type TEXT,
      discount_value INTEGER,
      min_booking_amount INTEGER,
      expires_at TEXT,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      room_id TEXT,
      room_number TEXT,
      staff_id TEXT,
      staff_name TEXT,
      task_type TEXT,
      priority TEXT,
      status TEXT,
      notes TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS hotel_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS payment_channels (
      id TEXT PRIMARY KEY,
      type TEXT,
      title TEXT,
      badge TEXT,
      account_name TEXT,
      account_number TEXT,
      email TEXT,
      qr_image TEXT,
      qr_label TEXT,
      color_theme TEXT
    );

    CREATE TABLE IF NOT EXISTS entertainment_banners (
      id TEXT PRIMARY KEY,
      title TEXT,
      category TEXT,
      tag TEXT,
      description TEXT,
      image_url TEXT,
      rating TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      name TEXT,
      role TEXT,
      stars INTEGER,
      date TEXT,
      avatar TEXT,
      comment TEXT,
      created_at TEXT
    );
  `);

  const bookingCols = [
    'cccd_back_photo', 'rental_type', 'check_in_time', 'check_out_time', 'hours',
    'voucher_code', 'discount_amount', 'food_items', 'daily_cleaning', 'laundry_service'
  ];
  for (const col of bookingCols) {
    try {
      db.exec(`ALTER TABLE bookings ADD COLUMN ${col} TEXT;`);
    } catch (e) {}
  }
}

// Hàm Nạp Toàn Bộ Dữ Liệu Mẫu Đầy Đủ & Phong Phú (Comprehensive Seed Data)
function seedFullSampleData() {
  // 1. SEED USERS (Nhân viên các bộ phận & Khách hàng mẫu & Admin)
  const users = [
    {
      id: 'admin-1',
      email: 'admin@smartstay.vn',
      password: '123456',
      name: 'Nguyễn Văn Quản Trị (Tổng Quản Lý)',
      phone: '0909.888.999',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
    },
    {
      id: 'staff-1',
      email: 'mai.staff@smartstay.vn',
      password: '123456',
      name: 'Trần Thị Mai (Trưởng Nhóm Buồng Phòng)',
      phone: '0987.654.321',
      role: 'STAFF',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200',
    },
    {
      id: 'staff-2',
      email: 'tuan.staff@smartstay.vn',
      password: '123456',
      name: 'Lê Anh Tuấn (Kỹ Thuật & Bảo Trì)',
      phone: '0977.112.233',
      role: 'STAFF',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    },
    {
      id: 'staff-3',
      email: 'yen.staff@smartstay.vn',
      password: '123456',
      name: 'Phạm Hoàng Yến (Lễ Tân & CSKH)',
      phone: '0918.223.344',
      role: 'STAFF',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    },
    {
      id: 'staff-4',
      email: 'bao.staff@smartstay.vn',
      password: '123456',
      name: 'Đỗ Quốc Bảo (Buồng Phòng Ca Tối)',
      phone: '0934.556.677',
      role: 'STAFF',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    },
    {
      id: 'cust-1',
      email: 'an.nguyen@gmail.com',
      password: '123456',
      name: 'Nguyễn Văn An (Khách Thân Thiết)',
      phone: '0912.345.678',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
    },
    {
      id: 'cust-2',
      email: 'trang.hoang@gmail.com',
      password: '123456',
      name: 'Hoàng Thu Trang (Khách Du Lịch)',
      phone: '0988.777.666',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200',
    },
    {
      id: 'cust-3',
      email: 'khoi.dang@gmail.com',
      password: '123456',
      name: 'Đặng Minh Khôi (Khách Công Tác)',
      phone: '0945.123.789',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200',
    },
    {
      id: 'cust-4',
      email: 'phuong.vu@gmail.com',
      password: '123456',
      name: 'Vũ Bích Phương',
      phone: '0932.889.900',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    },
  ];

  const stmtUser = db.prepare(`
    INSERT OR REPLACE INTO users (id, email, password, name, phone, role, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  users.forEach((u) => stmtUser.run(u.id, u.email, u.password, u.name, u.phone, u.role, u.avatar));

  // 2. SEED ROOMS (8 Hạng phòng đa dạng các tầng và khu vực)
  const rooms = [
    {
      id: 'room-101',
      room_number: '101',
      name: 'Phòng Deluxe Ban Công Hoa Nắng',
      type: 'DELUXE',
      price_per_night: 650000,
      capacity: 2,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      ],
      amenities: ['Wifi 5G', 'Điều hòa 2 chiều', 'Smart TV 55 inch', 'Máy sấy tóc', 'Tủ lạnh mini', 'Ban công view đồi'],
      description: 'Phòng ngập tràn ánh sáng tự nhiên với ban công ngắm bình minh và sương sớm rực rỡ.',
      smart_lock_id: 'LOCK-101',
      current_pin_code: '839201',
    },
    {
      id: 'room-102',
      room_number: '102',
      name: 'Phòng Standard Yên Bình',
      type: 'STANDARD',
      price_per_night: 450000,
      capacity: 2,
      status: 'OCCUPIED',
      images: [
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800',
      ],
      amenities: ['Wifi 5G', 'Điều hòa Inverter', 'Nước nóng năng lượng', 'Bàn làm việc'],
      description: 'Phòng tiêu chuẩn ấm cúng, thiết kế tối giản, phù hợp cho cặp đôi hoặc chuyến công tác.',
      smart_lock_id: 'LOCK-102',
      current_pin_code: '194820',
    },
    {
      id: 'room-103',
      room_number: '103',
      name: 'Phòng Standard View Vườn Trúc',
      type: 'STANDARD',
      price_per_night: 480000,
      capacity: 2,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800',
      ],
      amenities: ['Wifi 5G', 'Điều hòa 2 chiều', 'Nóng lạnh', 'View sân vườn'],
      description: 'Không gian yên tĩnh nhìn thẳng ra rặng trúc xanh ngát, thoáng mát tự nhiên.',
      smart_lock_id: 'LOCK-103',
      current_pin_code: '451029',
    },
    {
      id: 'room-104',
      room_number: '104',
      name: 'Phòng Superior Cửa Sổ Hướng Đồi',
      type: 'SUPERIOR',
      price_per_night: 550000,
      capacity: 2,
      status: 'CLEANING',
      images: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
      ],
      amenities: ['Wifi 5G', 'Điều hòa', 'Loa Bluetooth Marshall', 'Tủ quần áo gỗ'],
      description: 'Cửa sổ vòm lãng mạn phong cách Scandinavian, view rừng thông thoai thoải.',
      smart_lock_id: 'LOCK-104',
      current_pin_code: '772109',
    },
    {
      id: 'room-201',
      room_number: '201',
      name: 'Suite Gia Đình Ấm Cúng (2PN & Bếp Riêng)',
      type: 'SUITE',
      price_per_night: 1100000,
      capacity: 4,
      status: 'CLEANING',
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
      ],
      amenities: ['Bếp nấu ăn riêng', 'Bồn tắm gỗ thảo dược', '2 Giường King', 'Ban công lớn', 'Máy giặt'],
      description: 'Căn hộ dịch vụ tiện nghi với đầy đủ bếp từ, nồi chiên không dầu, bồn tắm nằm thư giãn.',
      smart_lock_id: 'LOCK-201',
      current_pin_code: '582019',
    },
    {
      id: 'room-202',
      room_number: '202',
      name: 'Studio Gác Mái Hoàng Hôn (Có Máy Chiếu)',
      type: 'STUDIO',
      price_per_night: 850000,
      capacity: 3,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      ],
      amenities: ['Máy chiếu phim Full HD 120 inch', 'Tài khoản Netflix & K+', 'Khu đọc sách', 'Bếp mini'],
      description: 'Không gian cực chill với trần áp mái lãng mạn, máy chiếu phim rạp tại gia và view hoàng hôn.',
      smart_lock_id: 'LOCK-202',
      current_pin_code: '924102',
    },
    {
      id: 'room-203',
      room_number: '203',
      name: 'Phòng Deluxe Hướng Bình Minh',
      type: 'DELUXE',
      price_per_night: 700000,
      capacity: 2,
      status: 'OCCUPIED',
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      ],
      amenities: ['Ban công ngắm mây', 'Giường King đệm cao su non', 'Bàn trà ngắm cảnh'],
      description: 'Tầm nhìn đón ánh nắng bình minh đầu tiên trong ngày, rất thích hợp cho kỳ nghỉ dưỡng.',
      smart_lock_id: 'LOCK-203',
      current_pin_code: '338291',
    },
    {
      id: 'room-VILLA-01',
      room_number: 'VILLA-01',
      name: 'Villa Nguyên Căn Sân Vườn BBQ & Bể Bơi',
      type: 'VILLA',
      price_per_night: 2800000,
      capacity: 10,
      status: 'OCCUPIED',
      images: [
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
      ],
      amenities: ['Sân nướng BBQ 50m2', 'Bể bơi mini gia đình', '3 Phòng ngủ riêng', 'Phòng khách Smart TV 75 inch', 'Bếp đầy đủ gia vị'],
      description: 'Khu biệt thự tách biệt hoàn toàn với sân cỏ riêng, phù hợp cho đại gia đình hoặc nhóm bạn 8-10 người mở tiệc BBQ.',
      smart_lock_id: 'LOCK-VILLA-1',
      current_pin_code: '665120',
    },
    {
      id: 'room-301',
      room_number: '301',
      name: 'Phòng IMAX 200" VIP Laser Cinema (Khương Hạ)',
      type: 'IMAX',
      price_per_night: 550000,
      capacity: 4,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800',
        'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
        'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?w=800',
      ],
      amenities: [
        'Màn chiếu tương phản cao 200 inch Full HD/4K',
        'Máy chiếu Laser siêu nét độ sáng 3500 ANSI',
        'Hệ thống âm thanh loa vòm Dolby Atmos 7.1 Bass sâu',
        'Sofa Bed bọc nhung ngả lưng êm ái cho cặp đôi',
        'Tài khoản Netflix Premium, VieON VIP, K+ bản quyền',
        'Khóa cửa vân tay & mã PIN số tự động 24/7',
        'Điều hòa 2 chiều làm lạnh/ấm siêu êm',
        'Minibar bắp rang bơ & nước ngọt miễn phí',
      ],
      description:
        'Phòng chiếu phim chuẩn rạp IMAX mini 200 inch cao cấp bậc nhất tại CS1 Khương Hạ. Trang bị máy chiếu Laser 4K, loa vòm Dolby rung chấn như rạp CGV thu nhỏ, không gian cách âm 100% riêng tư tuyệt đối cho cặp đôi và nhóm bạn thân.',
      smart_lock_id: 'LOCK-301',
      current_pin_code: '301290',
    },
    {
      id: 'room-302',
      room_number: '302',
      name: 'Phòng IMAX 200" Grand Cinema & Chill (Khâm Thiên)',
      type: 'IMAX',
      price_per_night: 580000,
      capacity: 4,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=800',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800',
      ],
      amenities: [
        'Màn chiếu cong quang học 200 inch 4K HDR',
        'Loa Soundbar vòm công suất 300W có Sub rời',
        'Ghế Lazybag hạt xốp & sofa giường bọc da êm ái',
        'Tài khoản Netflix 4K, Youtube Premium không quảng cáo',
        'Máy chơi game PS5 / Nintendo giải trí 200 inch',
        'Tự check-in mã PIN thông minh bảo mật 24/24',
        'Đèn LED hoàng hôn Sunset Lamp chụp ảnh check-in sống ảo',
        'Miễn phí combo bắp rang bơ phô mai + 2 lon Coca',
      ],
      description:
        'Tuyệt tác rạp phim mini 200 inch tại CS2 12 ngõ 234 Khâm Thiên. Màn chiếu khổng lồ kết hợp dàn âm thanh vòm đỉnh cao và máy chơi game đối kháng. Phòng thơm tinh dầu quế ngọt ngào, ánh đèn chill lung linh, tuyệt đối kín đáo.',
      smart_lock_id: 'LOCK-302',
      current_pin_code: '720193',
    },
    {
      id: 'room-303',
      room_number: '303',
      name: 'Phòng IMAX 200" Suite Sunset Love (Khương Hạ)',
      type: 'IMAX',
      price_per_night: 620000,
      capacity: 4,
      status: 'AVAILABLE',
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800',
      ],
      amenities: [
        'Màn chiếu kích thước cực đại 200 inch Full HD sắc nét',
        'Hệ thống âm thanh rạp phim đa hướng Surround Sound',
        'Giường nệm cao su non êm ái kết hợp rèm nhung cách âm',
        'Kho phim bom tấn Netflix, HBO Go cập nhật mới nhất',
        'Mã khóa số PIN tự động nhận qua tin nhắn bảo mật 100%',
        'Điều hòa Inverter mát sâu & bình nước nóng cao cấp',
      ],
      description:
        'Không gian hẹn hò lãng mạn phong cách Sweet Pink & Sunset ấm áp. Màn chiếu 200 inch cùng combo bắp nước chuẩn rạp, mang lại trải nghiệm xem phim riêng tư đỉnh cao.',
      smart_lock_id: 'LOCK-303',
      current_pin_code: '889920',
    },
  ];

  const stmtRoom = db.prepare(`
    INSERT OR REPLACE INTO rooms (id, room_number, name, type, price_per_night, capacity, status, images, amenities, description, smart_lock_id, current_pin_code)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  rooms.forEach((r) =>
    stmtRoom.run(
      r.id,
      r.room_number,
      r.name,
      r.type,
      r.price_per_night,
      r.capacity,
      r.status,
      JSON.stringify(r.images),
      JSON.stringify(r.amenities),
      r.description,
      r.smart_lock_id,
      r.current_pin_code
    )
  );

  // 3. SEED BOOKINGS (6 Đơn đặt phòng với các trạng thái thực tế: CHECKED_IN, CONFIRMED, COMPLETED, CANCELLED)
  const bookings = [
    {
      id: 'bk-1',
      booking_code: 'STAY-83921',
      customer_id: 'cust-1',
      customer_name: 'Nguyễn Văn An',
      customer_phone: '0912.345.678',
      customer_cccd: '030201008899',
      cccd_photo: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600',
      room_id: 'room-102',
      room_number: '102',
      room_name: 'Phòng Standard Yên Bình',
      check_in_date: '2026-11-08',
      check_out_date: '2026-11-10',
      nights: 2,
      total_price: 900000,
      status: 'CONFIRMED',
      payment_status: 'PENDING',
      door_pin_code: 'CHỜ_THANH_TOÁN',
      created_at: '2026-11-09 10:15:00',
    },
    {
      id: 'bk-2',
      booking_code: 'STAY-59120',
      customer_id: 'cust-2',
      customer_name: 'Hoàng Thu Trang',
      customer_phone: '0988.777.666',
      customer_cccd: '026198005544',
      cccd_photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600',
      room_id: 'room-201',
      room_number: '201',
      room_name: 'Suite Gia Đình Ấm Cúng (2PN & Bếp Riêng)',
      check_in_date: '2026-11-09',
      check_out_date: '2026-11-11',
      nights: 2,
      total_price: 2200000,
      status: 'CONFIRMED',
      payment_status: 'PAID',
      door_pin_code: '582019',
      created_at: '2026-11-07 14:30:00',
    },
    {
      id: 'bk-3',
      booking_code: 'STAY-77219',
      customer_id: 'cust-3',
      customer_name: 'Đặng Minh Khôi',
      customer_phone: '0945.123.789',
      customer_cccd: '001200004321',
      cccd_photo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600',
      room_id: 'room-VILLA-01',
      room_number: 'VILLA-01',
      room_name: 'Villa Nguyên Căn Sân Vườn BBQ & Bể Bơi',
      check_in_date: '2026-11-08',
      check_out_date: '2026-11-11',
      nights: 3,
      total_price: 8400000,
      status: 'CHECKED_IN',
      payment_status: 'PAID',
      door_pin_code: '665120',
      created_at: '2026-11-05 09:00:00',
    },
    {
      id: 'bk-4',
      booking_code: 'STAY-33821',
      customer_id: 'cust-4',
      customer_name: 'Vũ Bích Phương',
      customer_phone: '0932.889.900',
      customer_cccd: '',
      cccd_photo: '',
      room_id: 'room-203',
      room_number: '203',
      room_name: 'Phòng Deluxe Hướng Bình Minh',
      check_in_date: '2026-11-14',
      check_out_date: '2026-11-15',
      nights: 1,
      total_price: 700000,
      status: 'CONFIRMED',
      payment_status: 'PENDING',
      door_pin_code: 'CHỜ_THANH_TOÁN',
      created_at: '2026-11-09 11:45:00',
    },
    {
      id: 'bk-5',
      booking_code: 'STAY-12490',
      customer_id: 'cust-5',
      customer_name: 'David Miller',
      customer_phone: '0966.554.433',
      customer_cccd: 'P9823412',
      cccd_photo: '',
      room_id: 'room-101',
      room_number: '101',
      room_name: 'Phòng Deluxe Ban Công Hoa Nắng',
      check_in_date: '2026-11-03',
      check_out_date: '2026-11-05',
      nights: 2,
      total_price: 1300000,
      status: 'COMPLETED',
      payment_status: 'PAID',
      door_pin_code: '839201',
      created_at: '2026-11-01 11:20:00',
    },
    {
      id: 'bk-6',
      booking_code: 'STAY-90124',
      customer_id: 'cust-6',
      customer_name: 'Lê Quỳnh Nga',
      customer_phone: '0915.667.889',
      customer_cccd: '',
      cccd_photo: '',
      room_id: 'room-202',
      room_number: '202',
      room_name: 'Studio Gác Mái Hoàng Hôn (Có Máy Chiếu)',
      check_in_date: '2026-11-12',
      check_out_date: '2026-11-13',
      nights: 1,
      total_price: 850000,
      status: 'CANCELLED',
      payment_status: 'UNPAID',
      door_pin_code: '924102',
      created_at: '2026-11-07 20:00:00',
    },
  ];

  const stmtBooking = db.prepare(`
    INSERT OR REPLACE INTO bookings (id, booking_code, customer_id, customer_name, customer_phone, customer_cccd, cccd_photo, room_id, room_number, room_name, check_in_date, check_out_date, nights, total_price, status, payment_status, door_pin_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  bookings.forEach((b) =>
    stmtBooking.run(
      b.id,
      b.booking_code,
      b.customer_id,
      b.customer_name,
      b.customer_phone,
      b.customer_cccd,
      b.cccd_photo,
      b.room_id,
      b.room_number,
      b.room_name,
      b.check_in_date,
      b.check_out_date,
      b.nights,
      b.total_price,
      b.status,
      b.payment_status,
      b.door_pin_code,
      b.created_at
    )
  );

  // 4. SEED SERVICES (Dịch vụ đa dạng)
  const services = [
    { id: 'srv-1', name: 'Thuê xe máy Honda Vision đời mới', category: 'PHUONG_TIEN', price: 150000, unit: 'ngày', description: 'Xe ga tiết kiệm xăng, kèm 2 mũ bảo hiểm & áo mưa', is_active: 1 },
    { id: 'srv-2', name: 'Thuê xe máy Honda Wave Alpha', category: 'PHUONG_TIEN', price: 100000, unit: 'ngày', description: 'Xe số chạy khỏe, phù hợp đi phượt các cung đường dốc', is_active: 1 },
    { id: 'srv-3', name: 'Thuê xe đạp đôi dạo quanh hồ', category: 'PHUONG_TIEN', price: 50000, unit: 'giờ', description: 'Xe đạp đôi phong cách vintage chụp ảnh check-in', is_active: 1 },
    { id: 'srv-4', name: 'Set Bếp Than & Nướng BBQ Sân Vườn', category: 'AM_THUC', price: 250000, unit: 'lần', description: 'Gồm bếp nướng, vỉ inox, kẹp gắp, 3kg than hoa sạch không khói', is_active: 1 },
    { id: 'srv-5', name: 'Bữa sáng Homestay (Bánh Đa Cua / Bún Cá / Phở Bò)', category: 'AM_THUC', price: 45000, unit: 'suất', description: 'Đặc sản nóng hổi tự nấu kèm trà đá / cà phê phin tự pha', is_active: 1 },
    { id: 'srv-6', name: 'Set Trà Sen Tây Hồ & Bánh Đậu Xanh Rồng Vàng', category: 'AM_THUC', price: 65000, unit: 'set', description: 'Thưởng trà chiều thanh tịnh ngắm view đồi thông', is_active: 1 },
    { id: 'srv-7', name: 'Dịch vụ Giặt Sấy Lấy Ngay trong 3 Giờ', category: 'TIEN_ICH', price: 35000, unit: 'kg', description: 'Giặt xả thơm mát Comfort, sấy khô gấp gọn trả tận cửa phòng', is_active: 1 },
    { id: 'srv-8', name: 'Xe Ô Tô 7 Chỗ Đưa Đón Ga Tàu / Sân Bay', category: 'TIEN_ICH', price: 450000, unit: 'chuyến', description: 'Xe Innova đời mới máy lạnh, tài xế bản địa nhiệt tình', is_active: 1 },
    { id: 'srv-9', name: 'Bia Sài Gòn Special / Bia Tiger (Minibar)', category: 'MINIBAR', price: 25000, unit: 'lon', description: 'Ướp lạnh sẵn trong tủ minibar từng phòng', is_active: 1 },
    { id: 'srv-10', name: 'Nước khoáng Lavie 500ml', category: 'MINIBAR', price: 10000, unit: 'chai', description: 'Miễn phí 2 chai đầu/ngày, chai tiếp theo tính phí', is_active: 1 },
  ];

  const stmtService = db.prepare(`
    INSERT OR REPLACE INTO services (id, name, category, price, unit, description, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  services.forEach((s) => stmtService.run(s.id, s.name, s.category, s.price, s.unit, s.description, s.is_active));

  // 5. SEED TASKS (5 Công việc buồng phòng thực tế)
  const tasks = [
    {
      id: 'task-1',
      room_id: 'room-201',
      room_number: '201',
      staff_id: 'staff-1',
      staff_name: 'Trần Thị Mai',
      task_type: 'DỌN CHECK-OUT',
      priority: 'KHAN_CAP',
      status: 'DANG_LAM',
      notes: 'Khách mới check-in lúc 14h chiều nay. Thay toàn bộ ga gối mới, xông tinh dầu sả chanh.',
      created_at: '2026-11-09 08:30:00',
    },
    {
      id: 'task-2',
      room_id: 'room-104',
      room_number: '104',
      staff_id: 'staff-4',
      staff_name: 'Đỗ Quốc Bảo',
      task_type: 'DỌN CHECK-OUT',
      priority: 'CAO',
      status: 'CHO_XU_LY',
      notes: 'Lau sạch kính cửa sổ vòm, bổ sung thêm 2 khăn tắm lớn và bộ bàn chải.',
      created_at: '2026-11-09 09:15:00',
    },
    {
      id: 'task-3',
      room_id: 'room-101',
      room_number: '101',
      staff_id: 'staff-2',
      staff_name: 'Lê Anh Tuấn',
      task_type: 'BẢO DƯỠNG THIẾT BỊ',
      priority: 'TRUNG_BINH',
      status: 'CHO_XU_LY',
      notes: 'Vệ sinh lưới lọc bụi điều hòa phòng 101 định kỳ theo tháng.',
      created_at: '2026-11-08 15:00:00',
    },
    {
      id: 'task-4',
      room_id: 'room-202',
      room_number: '202',
      staff_id: 'staff-3',
      staff_name: 'Phạm Hoàng Yến',
      task_type: 'KIỂM TRA MINIBAR',
      priority: 'THAP',
      status: 'HOAN_THANH',
      notes: 'Đã bổ sung 4 lon bia Tiger và 2 gói hạt điều sấy vào tủ lạnh.',
      created_at: '2026-11-08 11:00:00',
    },
    {
      id: 'task-5',
      room_id: 'room-VILLA-01',
      room_number: 'VILLA-01',
      staff_id: 'staff-2',
      staff_name: 'Lê Anh Tuấn',
      task_type: 'BẢO DƯỠNG THIẾT BỊ',
      priority: 'CAO',
      status: 'CHO_XU_LY',
      notes: 'Kiểm tra bếp nướng BBQ sân vườn và kiểm tra hệ thống lọc nước bể bơi mini.',
      created_at: '2026-11-09 07:45:00',
    },
  ];

  const stmtTask = db.prepare(`
    INSERT OR REPLACE INTO tasks (id, room_id, room_number, staff_id, staff_name, task_type, priority, status, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  tasks.forEach((t) => stmtTask.run(t.id, t.room_id, t.room_number, t.staff_id, t.staff_name, t.task_type, t.priority, t.status, t.notes, t.created_at));

  // 6. SEED ATTENDANCE (Nhật ký chấm công GPS)
  const attendances = [
    { id: 'att-1', staff_id: 'staff-1', staff_name: 'Trần Thị Mai', check_in_time: '2026-11-09 07:45:12', latitude: 21.10985, longitude: 106.39865, distance_meters: 18, status: 'ON_TIME', shift: 'Sáng' },
    { id: 'att-2', staff_id: 'staff-2', staff_name: 'Lê Anh Tuấn', check_in_time: '2026-11-09 07:52:40', latitude: 21.10992, longitude: 106.39878, distance_meters: 32, status: 'ON_TIME', shift: 'Sáng' },
    { id: 'att-3', staff_id: 'staff-3', staff_name: 'Phạm Hoàng Yến', check_in_time: '2026-11-08 13:50:05', latitude: 21.10981, longitude: 106.39862, distance_meters: 14, status: 'ON_TIME', shift: 'Chiều' },
    { id: 'att-4', staff_id: 'staff-4', staff_name: 'Đỗ Quốc Bảo', check_in_time: '2026-11-08 17:55:19', latitude: 21.10974, longitude: 106.39885, distance_meters: 28, status: 'ON_TIME', shift: 'Tối' },
  ];

  const stmtAtt = db.prepare(`
    INSERT OR REPLACE INTO attendances (id, staff_id, staff_name, check_in_time, latitude, longitude, distance_meters, status, shift)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  attendances.forEach((a) => stmtAtt.run(a.id, a.staff_id, a.staff_name, a.check_in_time, a.latitude, a.longitude, a.distance_meters, a.status, a.shift));

  // 7. SEED VOUCHERS (5 Mã khuyến mãi kích cầu)
  const vouchers = [
    { id: 'vouch-1', code: 'CHAOHOP2026', title: 'Ưu Đãi Chào Bạn Mới Giảm 15%', discount_type: 'PERCENT', discount_value: 15, min_booking_amount: 500000, expires_at: '2026-12-31', is_active: 1 },
    { id: 'vouch-2', code: 'STAYWEEK', title: 'Giảm 100k Khi Lưu Trú Từ 3 Đêm', discount_type: 'FIXED', discount_value: 100000, min_booking_amount: 1200000, expires_at: '2026-12-31', is_active: 1 },
    { id: 'vouch-3', code: 'VIPMEMBER', title: 'Tri Ân Khách Hàng Thân Thiết 20%', discount_type: 'PERCENT', discount_value: 20, min_booking_amount: 800000, expires_at: '2027-06-30', is_active: 1 },
    { id: 'vouch-4', code: 'CHILLWEEKEND', title: 'Ưu Đãi Nghỉ Dưỡng Cuối Tuần Giảm 50k', discount_type: 'FIXED', discount_value: 50000, min_booking_amount: 450000, expires_at: '2026-12-31', is_active: 1 },
    { id: 'vouch-5', code: 'VILLABIG', title: 'Giảm 300k Cho Khách Thuê Villa Sân Vườn', discount_type: 'FIXED', discount_value: 300000, min_booking_amount: 2500000, expires_at: '2027-01-01', is_active: 1 },
  ];

  const stmtVoucher = db.prepare(`
    INSERT OR REPLACE INTO vouchers (id, code, title, discount_type, discount_value, min_booking_amount, expires_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  vouchers.forEach((v) => stmtVoucher.run(v.id, v.code, v.title, v.discount_type, v.discount_value, v.min_booking_amount, v.expires_at, v.is_active));

  // 8. SEED HOTEL SETTINGS (Cấu hình khách sạn & Banking Vietcombank chuẩn)
  const settings = [
    ['HOTEL_NAME', 'CatHome - Sweet & Cozy Cinema Homestay 🐾'],
    ['HOTEL_ADDRESS', 'Số 10 Ngõ 18 Khương Hạ, Thanh Xuân & Số 12 Ngõ 234 Khâm Thiên, Đống Đa, Hà Nội'],
    ['HOTEL_PHONE', '0389936623'],
    ['HOTEL_ZALO', '0389936623'],
    ['HOTEL_EMAIL', 'home36@gmail.com'],
    ['BANK_NAME', 'Vietcombank (Ngân hàng TMCP Ngoại thương Việt Nam)'],
    ['BANK_ACCOUNT_NO', '1058542227'],
    ['BANK_ACCOUNT_NAME', 'NGUYEN DUC THIEN TRUONG'],
    ['BANK_BRANCH', 'PGD Hùng Vương'],
    ['CHECKIN_TIME', '14:00'],
    ['CHECKOUT_TIME', '12:00'],
    ['GPS_LATITUDE', '21.1098'],
    ['GPS_LONGITUDE', '106.3986'],
    ['GPS_RADIUS_METERS', '100'],
    ['QR_MODE', 'CUSTOM_IMAGE'],
    ['CUSTOM_QR_IMAGE', '/admin_vietcombank_qr.jpg'],
    ['ZALO_QR_IMAGE', '/admin_zalo_qr.jpg'],
  ];

  const stmtSet = db.prepare(`
    INSERT OR REPLACE INTO hotel_settings (key, value)
    VALUES (?, ?)
  `);
  settings.forEach(([k, v]) => stmtSet.run(k, v));

  // 9. SEED PAYMENT CHANNELS (Tài khoản nhận tiền & Kênh hỗ trợ khách hàng)
  const channels = [
    {
      id: 'channel-vcb',
      type: 'BANK',
      title: 'Vietcombank - PGD Hùng Vương',
      badge: 'Tài Khoản Nhận Chuyển Khoản',
      account_name: 'NGUYEN DUC THIEN TRUONG',
      account_number: '1058542227',
      email: '',
      qr_image: '/admin_vietcombank_qr.jpg',
      qr_label: 'Vietcombank VietQR',
      color_theme: 'emerald',
    },
    {
      id: 'channel-zalo',
      type: 'SUPPORT',
      title: 'CatHome - CSKH Trực Tuyến 🐾',
      badge: 'Kênh Hỗ Trợ Khách Hàng 24/24',
      account_name: '',
      account_number: '0389936623',
      email: 'home36@gmail.com',
      qr_image: '/admin_zalo_qr.jpg',
      qr_label: 'Zalo Admin 24/24',
      color_theme: 'pink',
    },
  ];

  const stmtChan = db.prepare(`
    INSERT OR REPLACE INTO payment_channels (id, type, title, badge, account_name, account_number, email, qr_image, qr_label, color_theme)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  channels.forEach((c) =>
    stmtChan.run(c.id, c.type, c.title, c.badge, c.account_name, c.account_number, c.email, c.qr_image, c.qr_label, c.color_theme)
  );

  // 10. SEED ENTERTAINMENT BANNERS (Gợi ý Phim, Nhạc Loa Vòm, Game Cho Khách Xem Ngang)
  const banners = [
    {
      id: 'ban-1',
      title: 'Hạ Cánh Nơi Anh (Crash Landing on You)',
      category: 'Phim Bom Tấn',
      tag: 'Netflix 200"',
      description: 'Chuyện tình lãng mạn kinh điển của điện ảnh Hàn Quốc, hình ảnh siêu sắc nét trên màn chiếu 200 inch.',
      image_url: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=800',
      rating: '9.8/10',
      created_at: '2026-11-10 10:00:00',
    },
    {
      id: 'ban-2',
      title: 'La La Land (Những Kẻ Khờ Mộng Mơ)',
      category: 'Phim Bom Tấn',
      tag: 'Âm Nhạc Tuyệt Đỉnh',
      description: 'Âm nhạc du dương thăng hoa cùng hệ thống loa vòm điện ảnh sống động tại CatHome.',
      image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
      rating: '9.5/10',
      created_at: '2026-11-10 10:01:00',
    },
    {
      id: 'ban-3',
      title: 'Lofi Chill Night & Acoustic Cặp Đôi',
      category: 'Âm Nhạc & Loa Vòm',
      tag: 'Spotify Bass Cực Sâu',
      description: 'Playlist nhạc chill êm dịu phát qua loa Bluetooth âm thanh vòm, không gian ngập tràn ánh đèn hoàng hôn.',
      image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800',
      rating: '9.9/10',
      created_at: '2026-11-10 10:02:00',
    },
    {
      id: 'ban-4',
      title: 'Stranger Things (Cậu Bé Mất Tích)',
      category: 'Phim Bom Tấn',
      tag: 'Hồi Hộp Gay Cấn',
      description: 'Hồi hộp từng giây với hiệu ứng âm thanh rùng rợn và màn hình siêu lớn cho nhóm bạn.',
      image_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800',
      rating: '9.6/10',
      created_at: '2026-11-10 10:03:00',
    },
    {
      id: 'ban-5',
      title: 'PS5 & FIFA / PES Đấu Trực Tuyến 200"',
      category: 'Game & Giải Trí',
      tag: 'Màn Chiếu 200" Cực Đã',
      description: 'Trải nghiệm chơi game bóng đá và đối kháng trên màn hình khổng lồ 200 inch mượt mà không độ trễ.',
      image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800',
      rating: '9.7/10',
      created_at: '2026-11-10 10:04:00',
    },
    {
      id: 'ban-6',
      title: 'Boardgame Mèo Nổ, Uno & Ma Sói',
      category: 'Game & Giải Trí',
      tag: 'Tặng Kèm Bắp Nước',
      description: 'Bộ sưu tập Boardgame đình đám chuẩn bị sẵn trong phòng cho các buổi tụ họp bạn bè thư giãn hết mình.',
      image_url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=800',
      rating: '9.8/10',
      created_at: '2026-11-10 10:05:00',
    },
  ];

  const stmtBanner = db.prepare(`
    INSERT OR REPLACE INTO entertainment_banners (id, title, category, tag, description, image_url, rating, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  banners.forEach((b) =>
    stmtBanner.run(b.id, b.title, b.category, b.tag, b.description, b.image_url, b.rating, b.created_at)
  );

  // 11. SEED CUSTOMER REVIEWS (Đánh giá trải nghiệm khách hàng CatHome)
  const initialReviews = [
    {
      id: 'r1',
      name: 'Ngọc Ánh & Quốc Tuấn',
      role: 'Cặp đôi lưu trú 4 tiếng',
      stars: 5,
      date: 'Hôm qua',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
      comment: 'Màn chiếu 200 inch quá khủng, xem phim Netflix nét căng như rạp CGV thu nhỏ vậy! Phòng thơm mùi tinh dầu quế rất thư giãn, 100% riêng tư không ai làm phiền.',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'r2',
      name: 'Minh Khoa',
      role: 'Sinh viên ĐH Thăng Long',
      stars: 5,
      date: '3 ngày trước',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200',
      comment: 'Self check-in bằng mã số thông minh siêu tiện, mình đến lúc 1h sáng vẫn vào phòng êm ru không cần gọi lễ tân. Combo bắp rang bơ với coca rất ngon!',
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'r3',
      name: 'Thanh Thảo & Huyền My',
      role: 'Nhóm bạn xem phim cuối tuần',
      stars: 5,
      date: '1 tuần trước',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200',
      comment: 'Cơ sở 10 ngõ 18 Khương Hạ rất dễ tìm, ngõ rộng có chỗ gửi xe máy an toàn. Giá tính theo giờ quá mềm cho học sinh sinh viên. Chắc chắn sẽ quay lại nhiều lần!',
      created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    },
  ];

  const stmtRev = db.prepare(`
    INSERT OR IGNORE INTO reviews (id, name, role, stars, date, avatar, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  initialReviews.forEach((r) =>
    stmtRev.run(r.id, r.name, r.role, r.stars, r.date, r.avatar, r.comment, r.created_at)
  );

  console.log('✅ Đã nạp thành công toàn bộ Dữ Liệu Mẫu (Seed Data) chuẩn vào SQLite!');
}

initDatabase();
seedFullSampleData();

module.exports = db;
