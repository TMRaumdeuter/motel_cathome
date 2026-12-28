import { HOTEL_CONFIG } from '../constants/hotelConfig';

export function getVietQrImageUrl(amount: number, memo: string): string {
  const { bankId, accountNo, accountName } = HOTEL_CONFIG.bankInfo;
  const encodedMemo = encodeURIComponent(memo);
  const encodedName = encodeURIComponent(accountName);

  // Chuẩn đường dẫn tạo ảnh VietQR tự động theo chuẩn NAPAS
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${encodedMemo}&accountName=${encodedName}`;
}

