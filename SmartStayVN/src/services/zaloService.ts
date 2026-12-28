import { Linking, Alert } from 'react-native';
import { HOTEL_CONFIG } from '../constants/hotelConfig';

/**
 * Mở ứng dụng Zalo để chat trực tiếp với chủ homestay / hotline
 */
export const openZalo = (phoneNumber: string = HOTEL_CONFIG.phone) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  const zaloUrl = `https://zalo.me/${cleanPhone}`;

  Linking.openURL(zaloUrl).catch(() => {
    Alert.alert(
      'Không thể mở Zalo',
      `Thiết bị chưa cài Zalo hoặc không hỗ trợ deep link. Vui lòng gọi trực tiếp số: ${phoneNumber}`,
      [
        { text: 'Gọi điện', onPress: () => callHotline(cleanPhone) },
        { text: 'Đóng' },
      ]
    );
  });
};

/**
 * Gọi điện thoại hotline trực tiếp
 */
export const callHotline = (phoneNumber: string = HOTEL_CONFIG.phone) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  Linking.openURL(`tel:${cleanPhone}`).catch(() => {
    Alert.alert('Lỗi', `Không thể quay số đến ${phoneNumber}`);
  });
};

