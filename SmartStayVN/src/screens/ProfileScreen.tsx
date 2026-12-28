import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  Alert,
  Linking,
  Platform,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { toggleDarkMode, setUser, logout, switchRole } from '../redux/slices/authSlice';
import { COLORS } from '../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { AuthModal } from '../components/AuthModal';
import { formatVND } from '../utils/formatters';

interface Props {
  navigation?: any;
}

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.currentUser);
  const activeRole = useSelector((state: RootState) => state.auth.activeRole);
  const isDarkMode = useSelector((state: RootState) => state.auth.isDarkMode);
  const bookings = useSelector((state: RootState) => state.bookings.bookings);
  const rooms = useSelector((state: RootState) => state.rooms.rooms);

  const cleaningCount = rooms.filter((r) => r.status === 'CLEANING').length;
  const availableCount = rooms.filter((r) => r.status === 'AVAILABLE').length;
  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [cccd, setCccd] = useState('030201008899');
  const [address, setAddress] = useState('Hà Nội, Việt Nam');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [newVoucherCode, setNewVoucherCode] = useState('');

  // Danh sách ví voucher của người dùng
  const [vouchersList, setVouchersList] = useState<any[]>([
    {
      id: 'v-new',
      code: user?.welcomeVoucher?.code || `BANMOI${(user?.phone || '8899').slice(-4)}`,
      title: 'Quà Tặng Bạn Mới - Giảm 20% Tổng Tiền',
      discount: 'Giảm 20%',
      type: 'PERCENT',
      value: 20,
      expiryText: 'Hiệu lực đúng 2 tiếng từ lúc tạo tài khoản',
      isNewUser: true,
      color: '#EC4899',
    },
    {
      id: 'v-1',
      code: 'CATHOMECLUB',
      title: 'Tri Ân Thành Viên CatHome',
      discount: 'Giảm 15%',
      type: 'PERCENT',
      value: 15,
      expiryText: 'Hạn dùng: 31/12/2026',
      color: '#DB2777',
    },
    {
      id: 'v-2',
      code: 'HSSV',
      title: 'Học Sinh - Sinh Viên',
      discount: 'Giảm 30.000đ',
      type: 'FIXED',
      value: 30000,
      expiryText: 'Áp dụng cho HSSV có thẻ',
      color: '#2563EB',
    },
    {
      id: 'v-3',
      code: 'NIGHTCHILL',
      title: 'Xem Phim & Lưu Trú Qua Đêm',
      discount: 'Giảm 50.000đ',
      type: 'FIXED',
      value: 50000,
      expiryText: 'Áp dụng cho đơn qua đêm',
      color: '#7C3AED',
    },
  ]);

  const handleAddNewVoucher = () => {
    const code = newVoucherCode.trim().toUpperCase();
    if (!code) {
      Alert.alert('Lỗi', 'Vui lòng nhập mã voucher!');
      return;
    }
    if (vouchersList.some((v) => v.code === code)) {
      Alert.alert('Thông báo', `Mã "${code}" đã có sẵn trong ví voucher của bạn!`);
      return;
    }

    const newVoucher = {
      id: `v-${Date.now()}`,
      code,
      title: `Voucher ưu đãi ${code}`,
      discount: code.includes('50') ? 'Giảm 50.000đ' : 'Giảm 10%',
      type: code.includes('50') ? 'FIXED' : 'PERCENT',
      value: code.includes('50') ? 50000 : 10,
      expiryText: 'Hạn dùng: 31/12/2026',
      color: '#059669',
    };

    setVouchersList([newVoucher, ...vouchersList]);
    setNewVoucherCode('');
    Alert.alert('Thành công', `Đã thêm mã "${code}" vào ví voucher của bạn! Bạn có thể áp dụng khi đặt phòng.`);
  };

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);

  const myBookingsCount = bookings.filter(
    (b) => b.customerName === user?.name || b.customerPhone === user?.phone
  ).length;

  const handleSaveProfile = () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Họ tên không được để trống!');
      return;
    }

    if (user) {
      dispatch(
        setUser({
          ...user,
          name,
          phone,
          email,
        })
      );
    }
    setIsEditing(false);
    Alert.alert('Thành công', 'Đã cập nhật thông tin hồ sơ cá nhân thành công!');
  };

  const handleChangePassword = () => {
    if (!oldPassword || !newPassword) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ mật khẩu cũ và mới!');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Xác nhận mật khẩu mới không khớp!');
      return;
    }

    setShowChangePassModal(false);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    Alert.alert('Thành công', 'Đổi mật khẩu thành công! Hãy ghi nhớ mật khẩu mới của bạn.');
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmLogout = window.confirm('Bạn có chắc chắn muốn đăng xuất tài khoản?');
      if (confirmLogout) {
        dispatch(logout());
        window.alert('Bạn đã đăng xuất khỏi phiên làm việc.');
      }
      return;
    }

    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất tài khoản?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
          Alert.alert('Đã đăng xuất', 'Bạn đã đăng xuất khỏi phiên làm việc.');
        },
      },
    ]);
  };

  const handleToggleNotification = async (val: boolean) => {
    setIsNotificationEnabled(val);
    if (val) {
      if (Platform.OS === 'web') {
        if ('Notification' in window) {
          try {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') {
              new Notification('CatHome 🐾', {
                body: 'Đã kích hoạt nhận thông báo ưu đãi và Combo quà tặng Zalo!',
              });
              Alert.alert('Thành công', 'Đã cấp quyền và bật nhận thông báo ưu đãi & Combo Zalo!');
            } else {
              Alert.alert('Thông báo', 'Bạn chưa cho phép quyền gửi thông báo trên trình duyệt.');
            }
          } catch (e) {
            Alert.alert('Thành công', 'Đã bật nhận thông báo ưu đãi & Combo Zalo!');
          }
        } else {
          Alert.alert('Thành công', 'Đã bật nhận thông báo ưu đãi & Combo Zalo!');
        }
      } else {
        try {
          const Notifications = await import('expo-notifications');
          if (Notifications && typeof Notifications.requestPermissionsAsync === 'function') {
            const { status } = await Notifications.requestPermissionsAsync();
            if (status === 'granted') {
              if (typeof Notifications.scheduleNotificationAsync === 'function') {
                await Notifications.scheduleNotificationAsync({
                  content: {
                    title: 'CatHome 🐾 Xin chào!',
                    body: 'Bạn đã kích hoạt nhận thông báo ưu đãi & Combo quà tặng Zalo thành công!',
                  },
                  trigger: null,
                });
              }
              Alert.alert('Thành công', 'Đã cấp quyền và bật nhận thông báo ưu đãi & Combo Zalo!');
            } else {
              Alert.alert('Thông báo', 'Vui lòng cấp quyền thông báo trong Cài đặt thiết bị.');
            }
          } else {
            Alert.alert('Thành công', 'Đã bật nhận thông báo ưu đãi & Combo Zalo!');
          }
        } catch (e) {
          Alert.alert('Thành công', 'Đã bật nhận thông báo ưu đãi & Combo Zalo!');
        }
      }
    } else {
      Alert.alert('Đã tắt', 'Đã tắt nhận thông báo ưu đãi.');
    }
  };

  const handleOpenZaloHotline = () => {
    Linking.openURL('https://zalo.me/0389936623').catch(() => {
      Alert.alert('Hotline Hỗ Trợ 24/24', 'Vui lòng liên hệ số Zalo: 0389 936 623');
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.scroll, { paddingTop: Math.max(insets.top, 20) + 10 }]}
    >
      {/* 1. Profile Header Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarWrapper}>
          <Image
            source={{
              uri:
                user?.avatar ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
            }}
            style={styles.avatar}
          />
          {user && (
            <TouchableOpacity
              style={styles.avatarEditBadge}
              onPress={() => Alert.alert('Ảnh đại diện', 'Đã chọn ảnh đại diện từ thư viện ảnh.')}
            >
              <Ionicons name="camera" size={14} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>

        {user ? (
          <>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.phone || user.email}</Text>
            {user.role === 'ADMIN' ? (
              <View style={[styles.memberBadge, { backgroundColor: '#FDF2F8', borderColor: '#F472B6' }]}>
                <Ionicons name="shield-checkmark" size={13} color="#BE185D" style={{ marginRight: 4 }} />
                <Text style={[styles.memberBadgeText, { color: '#BE185D' }]}>CHỦ HOMESTAY • QUẢN TRỊ VIÊN CATHOME 🐾</Text>
              </View>
            ) : user.role === 'STAFF' ? (
              <View style={[styles.memberBadge, { backgroundColor: '#FDF2F8', borderColor: '#F472B6' }]}>
                <Ionicons name="sparkles" size={13} color="#BE185D" style={{ marginRight: 4 }} />
                <Text style={[styles.memberBadgeText, { color: '#BE185D' }]}>NHÂN SỰ VẬN HÀNH • CATHOME TEAM 🐾</Text>
              </View>
            ) : (
              <View style={styles.memberBadge}>
                <Ionicons name="paw" size={12} color="#EC4899" style={{ marginRight: 4 }} />
                <Text style={styles.memberBadgeText}>THÀNH VIÊN THÂN THIẾT • CATHOME CLUB 🐾</Text>
              </View>
            )}
          </>
        ) : (
          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <Text style={styles.userName}>Khách Hàng CatHome</Text>
            <Text style={styles.userEmail}>Chưa đăng nhập tài khoản</Text>
            <TouchableOpacity
              style={styles.btnLoginNow}
              onPress={() => setShowAuthModal(true)}
            >
              <Ionicons name="log-in-outline" size={17} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.btnLoginNowText}>Đăng Nhập</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Thống kê thẻ: CHỈ HIỂN THỊ KHI ĐÃ ĐĂNG NHẬP */}
        {user && (
          <View style={styles.statsRow}>
            {user.role === 'ADMIN' ? (
              <>
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#059669', fontSize: 15 }]}>{formatVND(totalRevenue)}</Text>
                  <Text style={styles.statLabel}>Tổng doanh thu</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#EC4899' }]}>{availableCount}/{rooms.length}</Text>
                  <Text style={styles.statLabel}>Phòng sẵn sàng</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#E11D48' }]}>{bookings.length}</Text>
                  <Text style={styles.statLabel}>Tổng đơn đặt</Text>
                </View>
              </>
            ) : user.role === 'STAFF' ? (
              <>
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#D97706' }]}>{cleaningCount}</Text>
                  <Text style={styles.statLabel}>Phòng cần dọn</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#059669' }]}>100m</Text>
                  <Text style={styles.statLabel}>Bán kính GPS</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#EC4899', fontSize: 13 }]}>Ca Sáng</Text>
                  <Text style={styles.statLabel}>Ca trực hôm nay</Text>
                </View>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => navigation?.navigate('MyBookingsTab')}
                >
                  <Text style={styles.statNumber}>{myBookingsCount}</Text>
                  <Text style={styles.statLabel}>Đơn đặt phòng</Text>
                </TouchableOpacity>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: '#E11D48' }]}>150</Text>
                  <Text style={styles.statLabel}>Điểm tích lũy</Text>
                </View>
                <View style={styles.statDivider} />
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => setShowVoucherModal(true)}
                >
                  <Text style={[styles.statNumber, { color: '#059669' }]}>{vouchersList.length}</Text>
                  <Text style={styles.statLabel}>Voucher khả dụng</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>

      {/* 2. Tiện ích nghiệp vụ theo vai trò (Chỉ hiện khi đã đăng nhập) */}
      {user?.role === 'ADMIN' ? (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Không Gian Quản Trị Viên (Mobile)</Text>
              <Text style={styles.sectionSubtitle}>Dành riêng cho Chủ Homestay CatHome 🐾</Text>
            </View>
            <TouchableOpacity
              style={styles.roleToggleBadge}
              onPress={() => {
                const nextRole = activeRole === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
                dispatch(switchRole(nextRole));
                Alert.alert(
                  'Chuyển đổi giao diện',
                  nextRole === 'CUSTOMER'
                    ? 'Đang xem dưới góc nhìn Khách Hàng. Bạn có thể bấm lại để quay về Quản trị.'
                    : 'Đã quay lại Không Gian Quản Trị Viên.'
                );
              }}
            >
              <Ionicons name={activeRole === 'ADMIN' ? 'eye-outline' : 'settings-outline'} size={14} color="#FFF" />
              <Text style={styles.roleToggleBadgeText}>
                {activeRole === 'ADMIN' ? 'Xem như Khách' : 'Về Quản Trị'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('AdminDashboardTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="stats-chart" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Báo Cáo Doanh Thu & Lấp Đầy</Text>
              <Text style={styles.quickActionSub}>Theo dõi số liệu tài chính và công suất phòng 24/7</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('AdminManageRooms')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="bed" size={20} color="#DB2777" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Quản Lý Sơ Đồ Phòng & Giá</Text>
              <Text style={styles.quickActionSub}>Thêm/sửa phòng, giá thuê và mã khóa PIN thông minh</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('AdminGuestManifest')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="id-card" size={20} color="#BE185D" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Sổ Khai Báo Cư Trú CCCD (Công An)</Text>
              <Text style={styles.quickActionSub}>Danh sách khách lưu trú xuất dữ liệu theo mẫu CA phường</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionRow, { borderBottomWidth: 0 }]}
            onPress={() => Linking.openURL('http://localhost:3001')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FFF1F2' }]}>
              <Ionicons name="laptop-outline" size={20} color="#E11D48" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Mở Cổng Quản Trị Web Toàn Diện</Text>
              <Text style={styles.quickActionSub}>http://localhost:3001 (Duyệt Banking Vietcombank, Quản lý nhân viên & dịch vụ)</Text>
            </View>
            <Ionicons name="open-outline" size={18} color="#E11D48" />
          </TouchableOpacity>
        </View>
      ) : user?.role === 'STAFF' ? (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Không Gian Nhân Viên Vận Hành</Text>
              <Text style={styles.sectionSubtitle}>Dành cho Nhân viên Buồng phòng & Lễ tân 🐾</Text>
            </View>
            <TouchableOpacity
              style={styles.roleToggleBadge}
              onPress={() => {
                const nextRole = activeRole === 'STAFF' ? 'CUSTOMER' : 'STAFF';
                dispatch(switchRole(nextRole));
                Alert.alert(
                  'Chuyển đổi giao diện',
                  nextRole === 'CUSTOMER'
                    ? 'Đang xem dưới góc nhìn Khách Hàng. Bấm lại để về chế độ Nhân viên.'
                    : 'Đã quay lại Không Gian Nhân Viên.'
                );
              }}
            >
              <Ionicons name={activeRole === 'STAFF' ? 'eye-outline' : 'briefcase-outline'} size={14} color="#FFF" />
              <Text style={styles.roleToggleBadgeText}>
                {activeRole === 'STAFF' ? 'Xem như Khách' : 'Về Làm Việc'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('StaffRoomsTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="bed" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Sơ Đồ Phòng & Việc Cần Dọn</Text>
              <Text style={styles.quickActionSub}>Cập nhật phòng đã dọn xong hoặc báo hỏng hóc</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('StaffGpsAttendanceTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="navigate" size={20} color="#DB2777" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Chấm Công GPS Vị Trí (100m)</Text>
              <Text style={styles.quickActionSub}>Điểm danh vào ca & tan ca chuẩn tọa độ cơ sở</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionRow, { borderBottomWidth: 0 }]}
            onPress={() => navigation?.navigate('StaffScannerTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="qr-code" size={20} color="#BE185D" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Quét QR Check-in Nhận Phòng</Text>
              <Text style={styles.quickActionSub}>Xác thực mã phòng khách đến nhận phòng</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      ) : user ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tiện Ích Khách Hàng</Text>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => navigation?.navigate('MyBookingsTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="receipt" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Đơn Đặt Phòng Của Tôi</Text>
              <Text style={styles.quickActionSub}>Xem mã khóa số 24/7, phòng đã đặt và hóa đơn</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={() => setShowVoucherModal(true)}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FFF1F2' }]}>
              <Ionicons name="gift" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Kho Voucher & Mã Khuyến Mãi</Text>
              <Text style={styles.quickActionSub}>{vouchersList.length} mã ưu đãi sẵn sàng áp dụng</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionRow, { borderBottomWidth: 0 }]}
            onPress={handleOpenZaloHotline}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="chatbubbles" size={20} color="#DB2777" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Hỗ Trợ Khách Hàng 24/24</Text>
              <Text style={styles.quickActionSub}>Zalo Hotline: 0389 936 623 (phản hồi ngay lập tức)</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Hỗ Trợ & Cẩm Nang Homestay</Text>
          <TouchableOpacity
            style={styles.quickActionRow}
            onPress={handleOpenZaloHotline}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="chatbubbles" size={20} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Hotline / Zalo Hỗ Trợ 24/24</Text>
              <Text style={styles.quickActionSub}>Liên hệ admin: 0389 936 623</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionRow, { borderBottomWidth: 0 }]}
            onPress={() => navigation?.navigate('RoomGuideTab')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FDF2F8' }]}>
              <Ionicons name="help-buoy" size={20} color="#DB2777" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.quickActionTitle}>Cẩm Nang Sử Dụng Phòng & Máy Chiếu</Text>
              <Text style={styles.quickActionSub}>Hướng dẫn kết nối Netflix 200 inch & khóa số</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      )}

      {/* 3. Form Quản Lý Hồ Sơ Cá Nhân */}
      {user && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Thông Tin Cá Nhân</Text>
              <Text style={styles.sectionSubtitle}>Quản lý thông tin tài khoản và tự check-in</Text>
            </View>
            <TouchableOpacity
              style={styles.editToggleBtn}
              onPress={() => {
                if (isEditing) {
                  handleSaveProfile();
                } else {
                  setIsEditing(true);
                }
              }}
            >
              <Ionicons name={isEditing ? 'checkmark-circle' : 'create-outline'} size={16} color="#FFF" />
              <Text style={styles.editToggleBtnText}>{isEditing ? 'Lưu' : 'Chỉnh sửa'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Họ và tên khách hàng</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
              value={name}
              onChangeText={setName}
              editable={isEditing}
              placeholder="Nguyễn Văn A"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Số điện thoại liên hệ</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
              value={phone}
              onChangeText={setPhone}
              editable={isEditing}
              keyboardType="phone-pad"
              placeholder="0912.xxx.xxx"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Địa chỉ Email</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
              value={email}
              onChangeText={setEmail}
              editable={isEditing}
              keyboardType="email-address"
              placeholder="id@email.com"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Số CCCD / Định danh (để nhận mật khẩu tự check-in)</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
              value={cccd}
              onChangeText={setCccd}
              editable={isEditing}
              placeholder="03020100xxxx"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Địa chỉ thường trú</Text>
            <TextInput
              style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
              value={address}
              onChangeText={setAddress}
              editable={isEditing}
              placeholder="Thành phố / Tỉnh"
            />
          </View>
        </View>
      )}

      {/* 4. Cài đặt bảo mật & Ứng dụng */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Cài Đặt & Ứng Dụng</Text>

        {user && (
          <TouchableOpacity
            style={styles.settingRowAction}
            onPress={() => setShowChangePassModal(true)}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.text} />
              <Text style={styles.settingLabel}>Đổi mật khẩu tài khoản</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}

        <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
          <View style={styles.settingLeft}>
            <Ionicons name="notifications-outline" size={20} color={COLORS.text} />
            <Text style={styles.settingLabel}>Nhận thông báo ưu đãi & Combo Zalo</Text>
          </View>
          <Switch
            value={isNotificationEnabled}
            onValueChange={handleToggleNotification}
            trackColor={{ false: '#FCE7F3', true: '#F472B6' }}
            thumbColor={isNotificationEnabled ? '#EC4899' : '#FFF'}
          />
        </View>
      </View>

      {/* 5. Nút Đăng xuất / Đăng nhập */}
      {user ? (
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Đăng xuất tài khoản</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.loginBtnFooter} onPress={() => setShowAuthModal(true)}>
          <Ionicons name="log-in-outline" size={18} color="#EC4899" />
          <Text style={styles.loginBtnFooterText}>Đăng nhập</Text>
        </TouchableOpacity>
      )}

      {/* Modal Đổi Mật Khẩu */}
      {showChangePassModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.changePassBox}>
            <View style={styles.changePassHeader}>
              <Text style={styles.changePassTitle}>Đổi Mật Khẩu</Text>
              <TouchableOpacity onPress={() => setShowChangePassModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Mật khẩu hiện tại</Text>
              <TextInput
                style={styles.modalInput}
                secureTextEntry
                placeholder="Nhập mật khẩu hiện tại"
                value={oldPassword}
                onChangeText={setOldPassword}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Mật khẩu mới (ít nhất 6 ký tự)</Text>
              <TextInput
                style={styles.modalInput}
                secureTextEntry
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Xác nhận mật khẩu mới</Text>
              <TextInput
                style={styles.modalInput}
                secureTextEntry
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.btnCancelModal}
                onPress={() => setShowChangePassModal(false)}
              >
                <Text style={styles.btnCancelModalText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnConfirmModal} onPress={handleChangePassword}>
                <Text style={styles.btnConfirmModalText}>Cập nhật mật khẩu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Modal Kho Voucher & Mã Khuyến Mãi */}
      <Modal
        visible={showVoucherModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVoucherModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.voucherModalBox}>
            <View style={styles.changePassHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#FDF2F8', justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="gift" size={20} color="#EC4899" />
                </View>
                <View>
                  <Text style={styles.changePassTitle}>Ví Voucher CatHome 🐾</Text>
                  <Text style={{ fontSize: 11, color: '#64748B' }}>Ưu đãi áp dụng trực tiếp khi đặt phòng</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowVoucherModal(false)}>
                <Ionicons name="close-circle" size={26} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Nhập mã mới */}
            <View style={styles.voucherInputRow}>
              <TextInput
                style={styles.voucherTextInput}
                placeholder="Nhập mã voucher (VD: CATHOMECLUB, HSSV...)"
                placeholderTextColor="#94A3B8"
                value={newVoucherCode}
                onChangeText={setNewVoucherCode}
                autoCapitalize="characters"
              />
              <TouchableOpacity style={styles.btnAddVoucher} onPress={handleAddNewVoucher}>
                <Ionicons name="add-circle" size={18} color="#FFF" />
                <Text style={styles.btnAddVoucherText}>Thêm</Text>
              </TouchableOpacity>
            </View>

            {/* Danh sách voucher */}
            <ScrollView style={{ maxHeight: 380, marginTop: 12 }}>
              {vouchersList.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.voucherCard,
                    item.isNewUser && { borderColor: '#F472B6', backgroundColor: '#FFF5F8' },
                  ]}
                >
                  <View style={styles.voucherLeft}>
                    <View style={[styles.voucherTagBadge, { backgroundColor: item.color || '#EC4899' }]}>
                      <Ionicons name="pricetag" size={14} color="#FFF" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.voucherCardCode}>{item.code}</Text>
                        {item.isNewUser && (
                          <View style={styles.newBadge}>
                            <Text style={styles.newBadgeText}>MỚI 2H</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.voucherCardTitle}>{item.title}</Text>
                      <Text style={styles.voucherCardExpiry}>⏱ {item.expiryText}</Text>
                    </View>
                  </View>

                  <View style={styles.voucherRight}>
                    <TouchableOpacity
                      style={styles.btnCopyVoucher}
                      onPress={() => {
                        Alert.alert('Đã chọn mã!', `Mã "${item.code}" đã sẵn sàng. Khi chọn phòng, mã này sẽ được tự động điền hoặc bạn có thể gõ mã "${item.code}".`);
                      }}
                    >
                      <Ionicons name="copy-outline" size={14} color="#EC4899" />
                      <Text style={styles.btnCopyVoucherText}>Sao chép</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnUseVoucher}
                      onPress={() => {
                        setShowVoucherModal(false);
                        navigation?.navigate('HomeTab');
                        Alert.alert('Áp dụng Voucher', `Hãy chọn một phòng yêu thích tại CatHome để tự động nhận ưu đãi từ mã "${item.code}"!`);
                      }}
                    >
                      <Text style={styles.btnUseVoucherText}>Dùng ngay</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Auth Modal (Ảnh 1 chuẩn) */}
      <AuthModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setName(user?.name || '');
          setEmail(user?.email || '');
          setPhone(user?.phone || '');
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3,
    borderColor: '#FCE7F3',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#EC4899',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#831843',
  },
  userEmail: {
    fontSize: 13,
    color: '#9D174D',
    marginTop: 2,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  memberBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DB2777',
    letterSpacing: 0.5,
  },
  btnLoginNow: {
    marginTop: 12,
    backgroundColor: '#EC4899',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  btnLoginNowText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#FDF2F8',
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EC4899',
  },
  statLabel: {
    fontSize: 11,
    color: '#9D174D',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: '#FCE7F3',
  },

  // Sections
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#9D174D',
    marginBottom: 12,
  },
  roleToggleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EC4899',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  roleToggleBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  editToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EC4899',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editToggleBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Quick Action Rows
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#FDF2F8',
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#831843',
  },
  quickActionSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },

  // Fields
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 6,
  },
  fieldInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  fieldInputDisabled: {
    backgroundColor: '#FFF5F8',
    color: '#334155',
    borderColor: '#FCE7F3',
  },

  // Setting rows
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FDF2F8',
  },
  settingRowAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FDF2F8',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#831843',
  },

  // Buttons
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
  },
  logoutText: {
    color: '#E11D48',
    fontSize: 14,
    fontWeight: '800',
  },
  loginBtnFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FDF2F8',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
  },
  loginBtnFooterText: {
    color: '#EC4899',
    fontSize: 14,
    fontWeight: '800',
  },

  // Modal Đổi Mật Khẩu
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 999,
  },
  changePassBox: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 420,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  changePassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  changePassTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#831843',
  },
  modalInputGroup: {
    marginBottom: 14,
  },
  modalInputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#FCE7F3',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#FFF5F8',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  btnCancelModal: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  btnCancelModalText: {
    color: '#475569',
    fontWeight: '700',
  },
  btnConfirmModal: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#EC4899',
  },
  btnConfirmModalText: {
    color: '#FFF',
    fontWeight: '800',
  },

  // Voucher Wallet Modal
  voucherModalBox: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 520,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  voucherInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  voucherTextInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    backgroundColor: '#FFF5F8',
    color: '#0F172A',
    fontWeight: '700',
  },
  btnAddVoucher: {
    backgroundColor: '#EC4899',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnAddVoucherText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 13,
  },
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  voucherLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  voucherTagBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voucherCardCode: {
    fontSize: 14,
    fontWeight: '900',
    color: '#831843',
    letterSpacing: 0.5,
  },
  newBadge: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#F472B6',
  },
  newBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#BE185D',
  },
  voucherCardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  voucherCardExpiry: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 3,
  },
  voucherRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  btnCopyVoucher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FDF2F8',
    borderWidth: 0.5,
    borderColor: '#FCE7F3',
  },
  btnCopyVoucherText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  btnUseVoucher: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnUseVoucherText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
