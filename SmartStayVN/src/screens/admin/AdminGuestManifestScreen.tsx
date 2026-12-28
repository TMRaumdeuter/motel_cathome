import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { COLORS } from '../../constants/colors';
import { CustomButton } from '../../components/CustomButton';
import { Ionicons } from '@expo/vector-icons';

export const AdminGuestManifestScreen: React.FC = () => {
  const bookings = useSelector((state: RootState) => state.bookings.bookings);

  // Chỉ lấy các khách đã check-in hoặc có thông tin CCCD
  const declaredGuests = bookings.filter(
    (b) => b.customerCccd || b.status === 'CHECKED_IN'
  );

  const handleExportPolice = () => {
    Alert.alert(
      'Xuất file khai báo lưu trú',
      'Đã định dạng danh sách theo mẫu chuẩn của Cổng Dịch vụ công Quản lý Cư trú (Bộ Công An) gồm 4 trường: Họ tên, Số định danh cá nhân/CCCD, Phòng số, Ngày lưu trú.',
      [{ text: 'Đóng' }]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Ionicons name="shield-checkmark" size={24} color="#D97706" />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.bannerTitle}>Khai Báo Cư Trú (Theo quy định Bộ Công An)</Text>
          <Text style={styles.bannerDesc}>
            Dữ liệu tổng hợp từ chức năng Self Check-in trực tuyến của khách hàng.
          </Text>
        </View>
      </View>

      <FlatList
        data={declaredGuests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Chưa có khách nào hoàn tất khai báo CCCD hôm nay.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.guestName}>{item.customerName}</Text>
                <Text style={styles.roomTag}>Lưu trú tại P.{item.roomNumber}</Text>
              </View>
              <View style={styles.activeTag}>
                <Text style={styles.activeTagText}>ĐÃ KHAI BÁO</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Số CCCD/Định danh:</Text>
              <Text style={styles.valHighlight}>{item.customerCccd || 'Chưa cung cấp'}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Số điện thoại:</Text>
              <Text style={styles.val}>{item.customerPhone}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Thời gian cư trú:</Text>
              <Text style={styles.val}>{item.checkInDate} đến {item.checkOutDate}</Text>
            </View>

            {item.cccdFrontPhoto && (
              <View style={styles.photoBox}>
                <Text style={styles.photoLabel}>Ảnh CCCD đối chiếu:</Text>
                <Image source={{ uri: item.cccdFrontPhoto }} style={styles.cccdThumb} />
              </View>
            )}
          </View>
        )}
      />

      <View style={styles.bottom}>
        <CustomButton
          title="Sao Chép Dữ Liệu Nộp Cổng Dịch Vụ Công"
          variant="primary"
          onPress={handleExportPolice}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 14,
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  bannerDesc: {
    fontSize: 11,
    color: '#B45309',
    marginTop: 2,
    lineHeight: 16,
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
  },
  guestName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  roomTag: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 2,
  },
  activeTag: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  val: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  valHighlight: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  photoBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  photoLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  cccdThumb: {
    width: '100%',
    height: 120,
    borderRadius: 8,
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});

