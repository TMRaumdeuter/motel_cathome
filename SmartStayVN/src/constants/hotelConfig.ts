export const HOTEL_CONFIG = {
  name: 'CatHome',
  slogan: 'Ngôi Nhà Mèo Ấm Cúng & Rạp Chiếu Phim 200 Inch',
  address: 'Số 10 Ngõ 18 Khương Hạ, Thanh Xuân & Số 12 Ngõ 234 Khâm Thiên, Đống Đa, Hà Nội',
  phone: '0389936623',
  zalo: '0389936623',
  email: 'home36@gmail.com',
  // Tọa độ định vị khách sạn (Mặc định tại Trường ĐH Sao Đỏ)
  coordinates: {
    latitude: 21.1098,
    longitude: 106.3986,
    allowedRadiusMeters: 100, // Đúng quy định đề tài: Bán kính 100m
  },
  // Cấu hình tài khoản nhận thanh toán VietQR (Chuẩn NAPAS 247 Vietcombank)
  bankInfo: {
    bankId: 'VCB', // Ngân hàng Vietcombank (Ngoại thương Việt Nam)
    bankName: 'Vietcombank',
    accountNo: '1058542227',
    accountName: 'NGUYEN DUC THIEN TRUONG',
    branch: 'PGD Hùng Vương',
  },
};
