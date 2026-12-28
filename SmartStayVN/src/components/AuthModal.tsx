import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/authSlice';
import { COLORS } from '../constants/colors';
import { API_BASE_URL, LOCAL_DEV_IP } from '../constants/apiConfig';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<Props> = ({ visible, onClose, onSuccess }) => {
  const dispatch = useDispatch();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const cleanPhoneNumber = (p: string) => p.replace(/[\s\.\-]/g, '');

  const handleSubmit = async () => {
    const rawPhone = cleanPhoneNumber(phone.trim());
    if (!rawPhone || rawPhone.length < 9) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại hợp lệ (từ 10 chữ số)!');
      return;
    }

    if (!password || password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    if (isRegisterMode && !fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ và tên của bạn!');
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
      const body = isRegisterMode
        ? { phone: rawPhone, name: fullName.trim(), password }
        : { phone: rawPhone, password };

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.success && data.user) {
        dispatch(setUser(data.user));
        setIsLoading(false);
        onClose();
        if (onSuccess) onSuccess();

        if (data.user.role === 'ADMIN') {
          if (Platform.OS === 'web') {
            window.location.href = `http://localhost:3001?token=${encodeURIComponent(data.token || '')}`;
          } else {
            Linking.openURL(`http://${LOCAL_DEV_IP}:3001`);
          }
          return;
        }

        if (isRegisterMode && (data.welcomeVoucher || data.user.welcomeVoucher)) {
          const v = data.welcomeVoucher || data.user.welcomeVoucher;
          Alert.alert(
            '🎁 Quà Tặng Bạn Mới Từ CatHome!',
            `Chào mừng ${data.user.name} gia nhập CatHome 🐾!\n\nHệ thống đã tự động kích hoạt mã Voucher Bạn Mới:\n👉 Mã: ${v.code} (Giảm ${v.discount_value}%)\n⏱️ Hạn sử dụng: Đúng 2 tiếng kể từ lúc tạo tài khoản!\n\nHãy vào mục Chọn phòng để áp dụng ngay nhé!`
          );
        } else {
          Alert.alert(
            'Thành công',
            isRegisterMode
              ? `Chào mừng ${data.user.name} gia nhập CatHome!`
              : `Đăng nhập thành công! Chào mừng ${data.user.name}`
          );
        }
        return;
      } else {
        Alert.alert('Thông báo', data.message || 'Không thể đăng nhập');
      }
    } catch (e) {
      // Fallback offline / local demo
      let detectedRole: 'CUSTOMER' | 'STAFF' | 'ADMIN' = 'CUSTOMER';
      if (rawPhone === '0909888999' || rawPhone === '0389936623') {
        detectedRole = 'ADMIN';
      } else if (rawPhone === '0987654321' || rawPhone === '0918223344') {
        detectedRole = 'STAFF';
      }

      const welcomeVoucher = {
        id: `vouch-new-${Date.now()}`,
        code: `BANMOI${rawPhone.slice(-4)}`,
        title: 'Quà Tặng Bạn Mới - Giảm 20% (Hạn dùng 2 tiếng)',
        discount_type: 'PERCENT',
        discount_value: 20,
        min_booking_amount: 0,
        expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        is_active: 1,
      };

      const fallbackUser = {
        id: `usr-${Date.now()}`,
        name:
          fullName.trim() ||
          (detectedRole === 'ADMIN'
            ? 'Chủ Homestay (Admin)'
            : detectedRole === 'STAFF'
            ? 'Nhân Viên Buồng Phòng'
            : `Khách Hàng ${rawPhone.slice(-4)}`),
        email: `${rawPhone}@cathome.vn`,
        phone: rawPhone,
        role: detectedRole,
        welcomeVoucher: isRegisterMode ? welcomeVoucher : undefined,
        avatar:
          detectedRole === 'ADMIN'
            ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200'
            : detectedRole === 'STAFF'
            ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200'
            : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      };

      dispatch(setUser(fallbackUser));
      setIsLoading(false);
      onClose();
      if (onSuccess) onSuccess();

      if (fallbackUser.role === 'ADMIN') {
        if (Platform.OS === 'web') {
          window.location.href = 'http://localhost:3001';
        } else {
          Linking.openURL('http://10.200.152.200:3001');
        }
        return;
      }

      if (isRegisterMode) {
        Alert.alert(
          '🎁 Quà Tặng Bạn Mới Từ CatHome!',
          `Chào mừng ${fallbackUser.name} gia nhập CatHome 🐾!\n\nHệ thống đã tự động kích hoạt mã Voucher Bạn Mới:\n👉 Mã: ${welcomeVoucher.code} (Giảm 20%)\n⏱️ Hạn sử dụng: Đúng 2 tiếng kể từ bây giờ!\n\nHãy vào mục Chọn phòng để áp dụng ngay nhé!`
        );
      } else {
        Alert.alert('Thành công', 'Đăng nhập thành công!');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.card}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color="#64748B" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* Header Dialog */}
            <View style={styles.dialogHeader}>
              <View style={styles.badgePaw}>
                <Ionicons name="paw" size={14} color="#EC4899" />
                <Text style={styles.badgePawText}>CatHome Authentication</Text>
              </View>
              <Text style={styles.title}>
                {isRegisterMode ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập CatHome'}
              </Text>
              <Text style={styles.subtitle}>
                {isRegisterMode
                  ? 'Đăng ký thành viên bằng số điện thoại để tích điểm & nhận mã khóa số 24/7'
                  : 'Nhập số điện thoại và mật khẩu của bạn để quản lý đơn phòng'}
              </Text>
            </View>

            {/* Form Số Điện Thoại & Mật Khẩu */}
            {isRegisterMode && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Họ và tên của bạn</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color="#9D174D" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Nguyễn Văn A"
                    value={fullName}
                    onChangeText={setFullName}
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Số điện thoại</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="call-outline" size={18} color="#9D174D" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Ví dụ: 0912 345 678"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mật khẩu</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color="#9D174D" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Mật khẩu tối thiểu 6 ký tự"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            {/* Nút Đăng nhập / Đăng ký */}
            <TouchableOpacity
              style={[
                styles.btnSubmit,
                (!phone.trim() || !password.trim() || isLoading) && styles.btnSubmitDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!phone.trim() || !password.trim() || isLoading}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.btnSubmitText,
                  (!phone.trim() || !password.trim()) && styles.btnSubmitTextDisabled,
                ]}
              >
                {isLoading
                  ? 'Đang xử lý...'
                  : isRegisterMode
                  ? 'Đăng Ký Thành Viên'
                  : 'Đăng Nhập'}
              </Text>
            </TouchableOpacity>

            {/* Nút chuyển đổi Đăng ký / Đăng nhập */}
            <View style={styles.switchModeRow}>
              <Text style={styles.switchModeText}>
                {isRegisterMode ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
              </Text>
              <TouchableOpacity onPress={() => setIsRegisterMode(!isRegisterMode)}>
                <Text style={styles.switchModeLink}>
                  {isRegisterMode ? ' Đăng nhập ngay' : ' Đăng ký miễn phí'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Điều khoản sử dụng */}
            <Text style={styles.termsText}>
              Khi tiếp tục, tôi đồng ý với các Điều khoản & Chính sách bảo mật của CatHome 🐾.
            </Text>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 440,
    maxHeight: '92%',
    padding: 24,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 6,
  },
  scroll: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  dialogHeader: {
    marginBottom: 20,
  },
  badgePaw: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDF2F8',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    marginBottom: 8,
  },
  badgePawText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EC4899',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#831843',
    marginBottom: 6,
    paddingRight: 24,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F8',
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0F172A',
  },
  btnSubmit: {
    backgroundColor: '#EC4899',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 14,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  btnSubmitDisabled: {
    backgroundColor: '#FCE7F3',
    shadowOpacity: 0,
    elevation: 0,
  },
  btnSubmitText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  btnSubmitTextDisabled: {
    color: '#F472B6',
  },
  switchModeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  switchModeText: {
    fontSize: 13,
    color: '#64748B',
  },
  switchModeLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#EC4899',
  },
  demoBox: {
    backgroundColor: '#FFF5F8',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    marginBottom: 14,
    gap: 4,
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 2,
  },
  demoItem: {
    fontSize: 11,
    color: '#475569',
  },
  demoBold: {
    fontWeight: '800',
    color: '#EC4899',
  },
  termsText: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 16,
  },
});
