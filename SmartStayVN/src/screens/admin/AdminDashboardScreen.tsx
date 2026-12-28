import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { COLORS } from '../../constants/colors';
import { formatVND } from '../../utils/formatters';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

export const AdminDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const rooms = useSelector((state: RootState) => state.rooms.rooms);
  const bookings = useSelector((state: RootState) => state.bookings.bookings);
  const attendanceLogs = useSelector((state: RootState) => state.attendance.records);

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const occupiedRooms = rooms.filter((r) => r.status === 'OCCUPIED').length;
  const cleaningRooms = rooms.filter((r) => r.status === 'CLEANING').length;
  const availableRooms = rooms.filter((r) => r.status === 'AVAILABLE').length;
  const maintenanceRooms = rooms.filter((r) => r.status === 'MAINTENANCE').length;

  const occupancyRate = rooms.length > 0 ? Math.round((occupiedRooms / rooms.length) * 100) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.title}>Báo Cáo Quản Trị Khách Sạn</Text>
        <Text style={styles.subtitle}>Tổng hợp số liệu doanh thu & buồng phòng hôm nay</Text>
      </View>

      {/* Thẻ doanh thu & lấp đầy */}
      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { backgroundColor: '#1E40AF' }]}>
          <Ionicons name="wallet-outline" size={24} color="#FFF" />
          <Text style={styles.metricValWhite}>{formatVND(totalRevenue)}</Text>
          <Text style={styles.metricLabelWhite}>Tổng doanh thu thực nhận</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: '#059669' }]}>
          <Ionicons name="pie-chart-outline" size={24} color="#FFF" />
          <Text style={styles.metricValWhite}>{occupancyRate}%</Text>
          <Text style={styles.metricLabelWhite}>Công suất phòng hiện tại</Text>
        </View>
      </View>

      {/* Tình trạng buồng phòng thực tế */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Phân bố trạng thái phòng ({rooms.length} phòng)</Text>
        <View style={styles.statusGrid}>
          <View style={styles.statusBox}>
            <Text style={[styles.statusNum, { color: COLORS.success }]}>{availableRooms}</Text>
            <Text style={styles.statusLabel}>Phòng trống</Text>
          </View>
          <View style={styles.statusBox}>
            <Text style={[styles.statusNum, { color: COLORS.danger }]}>{occupiedRooms}</Text>
            <Text style={styles.statusLabel}>Đang có khách</Text>
          </View>
          <View style={styles.statusBox}>
            <Text style={[styles.statusNum, { color: COLORS.warning }]}>{cleaningRooms}</Text>
            <Text style={styles.statusLabel}>Cần dọn dẹp</Text>
          </View>
          <View style={styles.statusBox}>
            <Text style={[styles.statusNum, { color: '#6B7280' }]}>{maintenanceRooms}</Text>
            <Text style={styles.statusLabel}>Đang bảo trì</Text>
          </View>
        </View>
      </View>

      {/* Lối tắt quản lý nghiệp vụ */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nghiệp vụ quản lý chính</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminManageRooms')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="bed" size={22} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.menuTitle}>Quản lý danh sách phòng</Text>
            <Text style={styles.menuDesc}>Thêm phòng mới, cập nhật giá, đổi ảnh phòng</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AdminGuestManifest')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="shield-checkmark" size={22} color="#D97706" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.menuTitle}>Sổ Khai báo Tạm trú (Công an)</Text>
            <Text style={styles.menuDesc}>Trích xuất danh sách CCCD khách đang lưu trú</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('StaffGpsAttendanceTab')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#D1FAE5' }]}>
            <Ionicons name="navigate" size={22} color="#059669" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.menuTitle}>Chấm công GPS nhân viên</Text>
            <Text style={styles.menuDesc}>Xem lịch sử chấm công trong bán kính 100m ({attendanceLogs.length} lượt)</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'center',
  },
  metricValWhite: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  metricLabelWhite: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 14,
  },
  statusGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusNum: {
    fontSize: 20,
    fontWeight: '800',
  },
  statusLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  menuDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});

