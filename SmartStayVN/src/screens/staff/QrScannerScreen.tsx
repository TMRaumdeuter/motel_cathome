import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { updateBookingStatus } from '../../redux/slices/bookingSlice';
import { updateRoomStatus } from '../../redux/slices/roomSlice';
import { COLORS } from '../../constants/colors';
import { CustomButton } from '../../components/CustomButton';
import { Ionicons } from '@expo/vector-icons';

export const QrScannerScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');

  const dispatch = useDispatch();
  const bookings = useSelector((state: RootState) => state.bookings.bookings);

  const processCheckInCode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    const foundBooking = bookings.find(
      (b) => b.bookingCode.toUpperCase() === trimmed || b.doorPinCode === trimmed
    );

    if (!foundBooking) {
      Alert.alert('Không tìm thấy', `Không tìm thấy đơn đặt phòng với mã "${trimmed}".`);
      setScanned(false);
      return;
    }

    Alert.alert(
      'Xác thực nhận phòng',
      `Khách hàng: ${foundBooking.customerName}\nPhòng: P.${foundBooking.roomNumber} - ${foundBooking.roomName}\nThời gian: ${foundBooking.checkInDate} đến ${foundBooking.checkOutDate}`,
      [
        {
          text: 'Hủy',
          onPress: () => setScanned(false),
        },
        {
          text: 'Xác nhận Check-in',
          onPress: () => {
            dispatch(updateBookingStatus({ bookingId: foundBooking.id, status: 'CHECKED_IN' }));
            dispatch(updateRoomStatus({ roomId: foundBooking.roomId, status: 'OCCUPIED' }));
            Alert.alert(
              'Thành công 🎉',
              `Đã xác nhận nhận phòng cho khách ${foundBooking.customerName}! Mã cửa mở ${foundBooking.doorPinCode}# đã được kích hoạt.`
            );
            setScanned(false);
            setManualCode('');
          },
        },
      ]
    );
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    processCheckInCode(data);
  };

  return (
    <View style={styles.container}>
      {/* Khung Camera Quét QR */}
      <View style={styles.cameraBox}>
        {!permission?.granted ? (
          <View style={styles.permissionBox}>
            <Ionicons name="camera-outline" size={50} color={COLORS.textMuted} />
            <Text style={styles.permissionText}>Cần quyền mở camera để quét mã QR check-in</Text>
            <CustomButton title="Cấp quyền máy ảnh" onPress={requestPermission} />
          </View>
        ) : (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
          >
            <View style={styles.scannerOverlay}>
              <View style={styles.scanTarget}>
                <View style={[styles.corner, styles.tl]} />
                <View style={[styles.corner, styles.tr]} />
                <View style={[styles.corner, styles.bl]} />
                <View style={[styles.corner, styles.br]} />
              </View>
              <Text style={styles.scanHint}>Hướng camera vào mã QR vé đặt phòng của khách</Text>
            </View>
          </CameraView>
        )}
      </View>

      {/* Nhập mã thủ công dự phòng */}
      <View style={styles.manualBox}>
        <Text style={styles.manualTitle}>Hoặc tra cứu mã đặt phòng</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: STAY-98214"
            value={manualCode}
            onChangeText={setManualCode}
            autoCapitalize="characters"
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={() => processCheckInCode(manualCode)}
          >
            <Ionicons name="search" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

        {scanned && (
          <CustomButton
            title="Quét lại mã khác"
            variant="outline"
            onPress={() => setScanned(false)}
            style={{ marginTop: 8 }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  cameraBox: {
    flex: 1,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  permissionBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 24,
  },
  permissionText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  scannerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanTarget: {
    width: 240,
    height: 240,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#FFF',
  },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  scanHint: {
    color: '#FFF',
    fontSize: 13,
    marginTop: 20,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  manualBox: {
    backgroundColor: '#FFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  manualTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '700',
  },
  searchBtn: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
