import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { addAttendance } from '../../redux/slices/attendanceSlice';
import { HOTEL_CONFIG } from '../../constants/hotelConfig';
import { calculateDistanceInMeters } from '../../utils/geoUtils';
import { COLORS } from '../../constants/colors';
import { CustomButton } from '../../components/CustomButton';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { AttendanceRecord } from '../../types';

export const StaffGpsAttendanceScreen: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.currentUser);
  const attendanceLogs = useSelector((state: RootState) => state.attendance.records);

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [currentCoords, setCurrentCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [simulateAtHotel, setSimulateAtHotel] = useState(true); // Mặc định bật giả lập để demo thuận tiện

  const hotelCoords = HOTEL_CONFIG.coordinates;
  const allowedRadius = hotelCoords.allowedRadiusMeters;

  // Lấy vị trí thực tế
  const fetchCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      if (simulateAtHotel) {
        // Giả lập tọa độ nhân viên đang đứng ở sảnh khách sạn (cách 15 mét)
        const simLat = hotelCoords.latitude + 0.0001;
        const simLon = hotelCoords.longitude + 0.0001;
        setCurrentCoords({ latitude: simLat, longitude: simLon });
        const d = calculateDistanceInMeters(simLat, simLon, hotelCoords.latitude, hotelCoords.longitude);
        setDistance(d);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Quyền định vị', 'Cần cấp quyền truy cập vị trí để đo khoảng cách chấm công.');
          setLoadingLocation(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const lat = location.coords.latitude;
        const lon = location.coords.longitude;

        setCurrentCoords({ latitude: lat, longitude: lon });
        const d = calculateDistanceInMeters(lat, lon, hotelCoords.latitude, hotelCoords.longitude);
        setDistance(d);
      }
    } catch (error) {
      Alert.alert('Lỗi định vị', 'Không thể đọc tọa độ GPS của thiết bị.');
    } finally {
      setLoadingLocation(false);
    }
  };

  useEffect(() => {
    fetchCurrentLocation();
  }, [simulateAtHotel]);

  const isWithinRadius = distance !== null && distance <= allowedRadius;

  const handleCheckIn = () => {
    if (!isWithinRadius) {
      Alert.alert(
        'Ngoài phạm vi',
        `Bạn đang cách cơ sở ${distance} mét. Quy định bắt buộc phải nằm trong bán kính ${allowedRadius} mét.`
      );
      return;
    }

    const now = new Date();
    const timeString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0'
    )}`;

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      staffId: user?.id || 'staff-1',
      staffName: user?.name || 'Nhân viên buồng phòng',
      checkInTime: timeString,
      latitude: currentCoords?.latitude || 0,
      longitude: currentCoords?.longitude || 0,
      distanceMeters: distance || 0,
      isWithinRadius: true,
      status: now.getHours() >= 9 ? 'LATE' : 'ON_TIME',
      shift: 'Sáng',
    };

    dispatch(addAttendance(newRecord));

    Alert.alert(
      'Chấm công thành công! ✅',
      `Nhân viên: ${newRecord.staffName}\nThời gian: ${timeString}\nKhoảng cách: ${distance} mét (Hợp lệ)`
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Box radar khoảng cách */}
      <View style={[styles.statusCard, isWithinRadius ? styles.validBorder : styles.invalidBorder]}>
        <View style={styles.radarIconBox}>
          <Ionicons
            name={isWithinRadius ? 'location' : 'location-outline'}
            size={40}
            color={isWithinRadius ? COLORS.success : COLORS.danger}
          />
        </View>

        <Text style={styles.distanceValue}>
          {distance !== null ? `${distance} m` : 'Đang đo...'}
        </Text>
        <Text style={styles.distanceLabel}>
          Khoảng cách tới {HOTEL_CONFIG.name}
        </Text>

        <View
          style={[
            styles.badge,
            { backgroundColor: isWithinRadius ? '#D1FAE5' : '#FEE2E2' },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: isWithinRadius ? '#065F46' : '#991B1B' },
            ]}
          >
            {isWithinRadius
              ? `HỢP LỆ (Trong bán kính ${allowedRadius}m)`
              : `KHÔNG HỢP LỆ (Vượt quá ${allowedRadius}m)`}
          </Text>
        </View>
      </View>

      {/* Switch Giả lập vị trí phục vụ Bảo vệ Đồ án */}
      <View style={styles.demoCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.demoTitle}>Chế độ Giả lập (Phục vụ Demo)</Text>
          <Text style={styles.demoDesc}>
            {simulateAtHotel
              ? 'Đang giả lập bạn đang đứng tại sảnh khách sạn'
              : 'Đang đọc tọa độ GPS thực tế từ chip điện thoại'}
          </Text>
        </View>
        <Switch
          value={simulateAtHotel}
          onValueChange={setSimulateAtHotel}
          trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
          thumbColor={simulateAtHotel ? COLORS.primary : '#F1F5F9'}
        />
      </View>

      {/* Tọa độ chi tiết */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Tọa độ kỹ thuật (GPS Geofencing)</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoKey}>Tọa độ Khách sạn:</Text>
          <Text style={styles.infoVal}>
            {hotelCoords.latitude}, {hotelCoords.longitude}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoKey}>Tọa độ Điện thoại:</Text>
          <Text style={styles.infoVal}>
            {currentCoords
              ? `${currentCoords.latitude.toFixed(4)}, ${currentCoords.longitude.toFixed(4)}`
              : 'Chưa có'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoKey}>Bán kính cho phép:</Text>
          <Text style={[styles.infoVal, { color: COLORS.primary }]}>
            Tối đa {allowedRadius} mét
          </Text>
        </View>

        <TouchableOpacity style={styles.refreshBtn} onPress={fetchCurrentLocation}>
          {loadingLocation ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Ionicons name="refresh" size={16} color={COLORS.primary} />
              <Text style={styles.refreshBtnText}>Làm mới GPS</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <CustomButton
        title="Bấm Chấm Công Vào Ca"
        variant={isWithinRadius ? 'success' : 'primary'}
        disabled={!isWithinRadius}
        onPress={handleCheckIn}
        style={{ marginVertical: 12 }}
      />

      {/* Lịch sử chấm công gần nhất */}
      <Text style={styles.historyHeading}>Lịch sử chấm công ca trực</Text>
      {attendanceLogs.map((log) => (
        <View key={log.id} style={styles.historyItem}>
          <View style={{ flex: 1 }}>
            <Text style={styles.logStaff}>{log.staffName} ({log.shift})</Text>
            <Text style={styles.logTime}>{log.checkInTime} • Cách {log.distanceMeters}m</Text>
          </View>
          <View style={styles.logBadge}>
            <Text style={styles.logBadgeText}>
              {log.status === 'ON_TIME' ? 'ĐÚNG GIỜ' : 'ĐI MUỘN'}
            </Text>
          </View>
        </View>
      ))}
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
  statusCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  validBorder: {
    borderColor: COLORS.success,
  },
  invalidBorder: {
    borderColor: '#FCA5A5',
  },
  radarIconBox: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  distanceValue: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.text,
  },
  distanceLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  demoDesc: {
    fontSize: 11,
    color: '#3B82F6',
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoKey: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginTop: 4,
    gap: 6,
  },
  refreshBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  historyHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 10,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logStaff: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  logTime: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  logBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  logBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065F46',
  },
});
