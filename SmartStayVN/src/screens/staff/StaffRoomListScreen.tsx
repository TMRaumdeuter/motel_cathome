import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { updateRoomStatus } from '../../redux/slices/roomSlice';
import { COLORS } from '../../constants/colors';
import { StatusBadge } from '../../components/StatusBadge';
import { Room, RoomStatus } from '../../types';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

export const StaffRoomListScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch();
  const rooms = useSelector((state: RootState) => state.rooms.rooms);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  const filtered = rooms.filter((r) => {
    if (activeFilter === 'ALL') return true;
    return r.status === activeFilter;
  });

  const cleaningCount = rooms.filter((r) => r.status === 'CLEANING').length;
  const availableCount = rooms.filter((r) => r.status === 'AVAILABLE').length;

  const handleChangeStatus = (room: Room, newStatus: RoomStatus, statusName: string) => {
    Alert.alert(
      'Cập nhật buồng phòng',
      `Xác nhận chuyển trạng thái phòng ${room.roomNumber} sang "${statusName}"?`,
      [
        { text: 'Hủy' },
        {
          text: 'Xác nhận',
          onPress: () => {
            dispatch(updateRoomStatus({ roomId: room.id, status: newStatus }));
            Alert.alert('Thành công', `Phòng ${room.roomNumber} đã chuyển sang "${statusName}".`);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Thống kê nhanh buồng phòng */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#FEF3C7' }]}>
          <Ionicons name="sparkles" size={20} color="#D97706" />
          <Text style={styles.summaryNum}>{cleaningCount}</Text>
          <Text style={styles.summaryLabel}>Phòng cần dọn</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#D1FAE5' }]}>
          <Ionicons name="checkmark-done" size={20} color="#059669" />
          <Text style={styles.summaryNum}>{availableCount}</Text>
          <Text style={styles.summaryLabel}>Phòng sẵn sàng</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {[
          { id: 'ALL', label: 'Tất cả' },
          { id: 'CLEANING', label: 'Cần dọn' },
          { id: 'OCCUPIED', label: 'Đang ở' },
          { id: 'AVAILABLE', label: 'Trống' },
        ].map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.filterBtn, activeFilter === f.id && styles.filterBtnActive]}
            onPress={() => setActiveFilter(f.id)}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === f.id && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Danh sách phòng dạng thẻ thao tác nhanh */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.roomCard}>
            <View style={styles.roomHeader}>
              <View>
                <Text style={styles.roomNumber}>Phòng {item.roomNumber}</Text>
                <Text style={styles.roomName}>{item.name}</Text>
              </View>
              <StatusBadge status={item.status} type="room" />
            </View>

            <View style={styles.detailsRow}>
              <Text style={styles.detailText}>Hạng: {item.type}</Text>
              <Text style={styles.detailText}>Khóa: {item.smartLockId}</Text>
              <Text style={styles.detailText}>Mã PIN: {item.currentPinCode}#</Text>
            </View>

            {/* Các nút bấm thao tác nghiệp vụ buồng phòng */}
            <View style={styles.actionButtons}>
              {item.status === 'CLEANING' && (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.btnCleanDone]}
                  onPress={() => handleChangeStatus(item, 'AVAILABLE', 'Đã dọn sạch')}
                >
                  <Ionicons name="checkmark-circle" size={16} color="#FFF" />
                  <Text style={styles.btnTextWhite}>Báo đã dọn xong</Text>
                </TouchableOpacity>
              )}

              {item.status === 'AVAILABLE' && (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.btnSetCleaning]}
                  onPress={() => handleChangeStatus(item, 'CLEANING', 'Cần dọn dẹp')}
                >
                  <Ionicons name="trash-outline" size={16} color="#B45309" />
                  <Text style={styles.btnTextWarning}>Báo cần dọn dẹp</Text>
                </TouchableOpacity>
              )}

              {item.status !== 'MAINTENANCE' ? (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.btnMaintenance]}
                  onPress={() => handleChangeStatus(item, 'MAINTENANCE', 'Đang bảo trì')}
                >
                  <Ionicons name="construct-outline" size={16} color="#4B5563" />
                  <Text style={styles.btnTextMuted}>Báo hỏng/bảo trì</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.actionBtn, styles.btnCleanDone]}
                  onPress={() => handleChangeStatus(item, 'AVAILABLE', 'Đã sửa xong')}
                >
                  <Ionicons name="checkmark-circle" size={16} color="#FFF" />
                  <Text style={styles.btnTextWhite}>Đã khắc phục xong</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingBottom: 8,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  summaryNum: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  filterTextActive: {
    color: '#FFF',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  roomCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  roomNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  roomName: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  detailText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  btnCleanDone: {
    backgroundColor: COLORS.success,
  },
  btnSetCleaning: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  btnMaintenance: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  btnTextWhite: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },
  btnTextWarning: {
    color: '#B45309',
    fontWeight: '700',
    fontSize: 12,
  },
  btnTextMuted: {
    color: '#4B5563',
    fontWeight: '600',
    fontSize: 12,
  },
});

