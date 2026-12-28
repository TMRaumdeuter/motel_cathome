import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { updateCheckInCccd } from '../../redux/slices/bookingSlice';
import { COLORS } from '../../constants/colors';
import { CustomButton } from '../../components/CustomButton';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Booking } from '../../types';

interface Props {
  route: any;
  navigation: any;
}

export const SelfCheckInScreen: React.FC<Props> = ({ route, navigation }) => {
  const { booking } = route.params as { booking: Booking };
  const dispatch = useDispatch();

  const [fullName, setFullName] = useState(booking.customerName);
  const [cccdNumber, setCccdNumber] = useState(booking.customerCccd || '');
  const [phone, setPhone] = useState(booking.customerPhone);
  const [imageUri, setImageUri] = useState<string | null>(booking.cccdFrontPhoto || null);
  const [agreeRules, setAgreeRules] = useState(true);

  // Chọn ảnh CCCD từ thư viện
  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh để tải ảnh CCCD.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      // Giả lập OCR trích xuất tự động số CCCD
      if (!cccdNumber) {
        setCccdNumber('030099' + Math.floor(100000 + Math.random() * 900000));
      }
    }
  };

  // Chụp ảnh trực tiếp bằng Camera
  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Quyền máy ảnh', 'Vui lòng cấp quyền máy ảnh để chụp CCCD.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      if (!cccdNumber) {
        setCccdNumber('030099' + Math.floor(100000 + Math.random() * 900000));
      }
    }
  };

  const handleCompleteCheckIn = () => {
    if (!fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ và tên.');
      return;
    }
    if (!cccdNumber.trim() || cccdNumber.length < 9) {
      Alert.alert('Lỗi', 'Vui lòng nhập số CCCD / Định danh cá nhân hợp lệ.');
      return;
    }
    if (!imageUri) {
      Alert.alert('Lỗi', 'Vui lòng chụp hoặc tải ảnh mặt trước CCCD để khai báo lưu trú.');
      return;
    }

    dispatch(
      updateCheckInCccd({
        bookingId: booking.id,
        cccd: cccdNumber,
        photoUri: imageUri,
      })
    );

    Alert.alert(
      'Check-in Thành Công! 🎉',
      `Chào mừng bạn đến với phòng P.${booking.roomNumber}!\nMật khẩu mở cửa thông minh của bạn là: ${booking.doorPinCode}#`,
      [
        {
          text: 'Xem mã mở cửa ngay',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.headerInfo}>
        <Text style={styles.title}>Self Check-in Không Chạm</Text>
        <Text style={styles.subtitle}>
          Khai báo thông tin lưu trú theo quy định của Bộ Công An & nhận mã số phòng {booking.roomNumber}.
        </Text>
      </View>

      {/* Box tải ảnh CCCD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ảnh mặt trước CCCD / Hộ chiếu</Text>
        {imageUri ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
            <TouchableOpacity style={styles.changePhotoBtn} onPress={handlePickImage}>
              <Ionicons name="camera-reverse" size={18} color="#FFF" />
              <Text style={styles.changePhotoText}>Đổi ảnh khác</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.uploadPlaceholder}>
            <Ionicons name="id-card-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.uploadHint}>Chụp ảnh hoặc tải lên từ thư viện ảnh</Text>
            <View style={styles.uploadActions}>
              <TouchableOpacity style={styles.uploadBtn} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={18} color={COLORS.primary} />
                <Text style={styles.uploadBtnText}>Chụp ảnh</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
                <Ionicons name="images" size={18} color={COLORS.primary} />
                <Text style={styles.uploadBtnText}>Chọn từ máy</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Form thông tin cá nhân */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Thông tin lưu trú</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Họ và tên khách</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="NGUYEN VAN A"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Số CCCD / Hộ chiếu (12 số)</Text>
          <TextInput
            style={styles.input}
            value={cccdNumber}
            onChangeText={setCccdNumber}
            placeholder="030099xxxxxx"
            keyboardType="number-pad"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Số điện thoại liên hệ</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="0912xxxxxx"
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAgreeRules(!agreeRules)}
        >
          <Ionicons
            name={agreeRules ? 'checkbox' : 'square-outline'}
            size={22}
            color={COLORS.primary}
          />
          <Text style={styles.checkboxText}>
            Tôi cam kết thông tin khai báo là chính xác và tuân thủ quy định trật tự của cơ sở lưu trú.
          </Text>
        </TouchableOpacity>
      </View>

      <CustomButton
        title="Hoàn tất Check-in & Nhận mã khóa phòng"
        variant="primary"
        disabled={!agreeRules}
        onPress={handleCompleteCheckIn}
      />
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
  headerInfo: {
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
    marginTop: 4,
    lineHeight: 18,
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
    marginBottom: 12,
  },
  uploadPlaceholder: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 8,
    marginBottom: 16,
  },
  uploadActions: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  uploadBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  previewContainer: {
    position: 'relative',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  changePhotoBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  changePhotoText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  checkboxText: {
    fontSize: 12,
    color: COLORS.textMuted,
    flex: 1,
    lineHeight: 16,
  },
});

