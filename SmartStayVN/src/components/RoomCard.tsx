import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Room } from '../types';
import { COLORS } from '../constants/colors';
import { StatusBadge } from './StatusBadge';

interface Props {
  room: Room;
  showStatus?: boolean;
  branchText?: string;
  branchCode?: string;
  onPress: () => void;
  onViewPricing?: () => void;
}

export const RoomCard: React.FC<Props> = ({
  room,
  showStatus = false,
  branchText,
  branchCode,
  onPress,
  onViewPricing,
}) => {
  // Xác định cơ sở nếu không truyền vào
  const defaultBranchText = branchText || (
    parseInt(room.roomNumber || '101', 10) % 2 === 1
      ? 'CS1: 10, ngõ 18 Khương Hạ'
      : 'CS2: 12, ngõ 234 Khâm Thiên'
  );
  const defaultBranchCode = branchCode || (
    parseInt(room.roomNumber || '101', 10) % 2 === 1 ? 'cs1' : 'cs2'
  );

  // Xác định tên hiển thị ngắn (VD: PRO, CINE CHILL, VIP IMAX)
  const shortName = room.name.toUpperCase().includes('PRO')
    ? 'PRO'
    : room.name.toUpperCase().includes('IMAX')
    ? 'IMAX'
    : room.name.toUpperCase().includes('CINE')
    ? 'CINE'
    : room.name.replace(/Phòng /i, '').trim();

  return (
    <View style={styles.card}>
      {/* 1. Hình ảnh phòng */}
      <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.imageContainer}>
        <Image
          source={{
            uri:
              room.images && room.images[0]
                ? room.images[0]
                : 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
          }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Chỉ hiện trạng thái phòng khi người dùng ĐÃ ĐĂNG NHẬP (showStatus === true) */}
        {showStatus && (
          <View style={styles.badgeOverlay}>
            <StatusBadge status={room.status} type="room" />
          </View>
        )}

        {/* Số phòng nhỏ góc phải */}
        <View style={styles.numberOverlay}>
          <Text style={styles.numberText}>P.{room.roomNumber}</Text>
        </View>
      </TouchableOpacity>

      {/* 2. Nội dung chuẩn giao diện CatHome giống hình ảnh */}
      <View style={styles.body}>
        {/* Tiêu đề có 2 trái tim hồng */}
        <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
          <Text style={styles.title} numberOfLines={1}>
            💗 {room.name.toUpperCase()} 💗
          </Text>
        </TouchableOpacity>

        {/* Địa chỉ cơ sở */}
        <Text style={styles.branchSubText}>{defaultBranchText}</Text>

        {/* Nút 1: Xem Thêm - 04 Màu DECOR PRO cs1 */}
        <TouchableOpacity
          style={styles.pinkOutlineBtn}
          activeOpacity={0.8}
          onPress={onPress}
        >
          <Text style={styles.pinkOutlineBtnText}>
            Xem Thêm - 04 Màu DECOR {shortName} {defaultBranchCode}
          </Text>
        </TouchableOpacity>

        {/* Nút 2: Bảng giá và Ưu đãi - PRO cs1 */}
        <TouchableOpacity
          style={styles.pinkOutlineBtn}
          activeOpacity={0.8}
          onPress={onViewPricing || onPress}
        >
          <Text style={styles.pinkOutlineBtnText}>
            Bảng giá và Ưu đãi - {shortName} {defaultBranchCode}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#BE185D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  imageContainer: {
    position: 'relative',
    height: 190,
    width: '100%',
    backgroundColor: '#FDF2F8',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badgeOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 2,
  },
  numberOverlay: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 2,
  },
  numberText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  body: {
    padding: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#E11D48',
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  branchSubText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 14,
  },
  pinkOutlineBtn: {
    width: '100%',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F472B6',
    backgroundColor: '#FFF5F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  pinkOutlineBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DB2777',
    textAlign: 'center',
  },
});
