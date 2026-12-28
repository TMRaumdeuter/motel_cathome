import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Platform,
  Linking,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { updateBookingStatus, updatePaymentStatus, setBookings } from '../../redux/slices/bookingSlice';
import { updateRoomStatus } from '../../redux/slices/roomSlice';
import { COLORS } from '../../constants/colors';
import { formatVND } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { CustomButton } from '../../components/CustomButton';
import { VietQrModal } from '../../components/VietQrModal';
import { AuthModal } from '../../components/AuthModal';
import { Ionicons } from '@expo/vector-icons';
import { Booking } from '../../types';
import { API_BASE_URL } from '../../constants/apiConfig';

interface Props {
  navigation: any;
}

export const MyBookingsScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.currentUser);
  const bookings = useSelector((state: RootState) => state.bookings.bookings);
  const [selectedBookingForQr, setSelectedBookingForQr] = useState<Booking | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Tải danh sách đơn đặt phòng từ API Backend (:3000)
  const fetchBookings = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        dispatch(setBookings(data.data));
      }
    } catch (e) {
      // Offline fallback
    }
  }, [dispatch]);

  useEffect(() => {
    fetchBookings();
    const unsub = navigation?.addListener?.('focus', fetchBookings);
    const timer = setInterval(fetchBookings, 5000);
    return () => {
      if (typeof unsub === 'function') unsub();
      clearInterval(timer);
    };
  }, [fetchBookings, navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  };

  // Lọc đơn phòng theo người dùng hiện tại (nếu là Admin thì hiển thị tất cả)
  const userBookings = user
    ? user.role === 'ADMIN'
      ? bookings
      : bookings.filter(
          (b) =>
            (user.id && b.customerId === user.id) ||
            b.customerPhone === user.phone ||
            b.customerName === user.name ||
            (user.phone && b.customerPhone && b.customerPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
        )
    : [];

  const handleCancelBooking = (booking: Booking) => {
    Alert.alert(
      'Yêu cầu hủy đơn đặt phòng',
      `Bạn muốn gửi yêu cầu hủy đơn ${booking.roomName}? Quản trị viên sẽ duyệt yêu cầu và xác nhận hoàn lại tiền cho bạn.`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Gửi yêu cầu hủy',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await fetch(`${API_BASE_URL}/api/bookings/${encodeURIComponent(booking.id)}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  status: 'CANCEL_REQUESTED',
                  bookingCode: booking.bookingCode,
                  roomId: booking.roomId,
                }),
              });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              dispatch(updateBookingStatus({ bookingId: booking.id, status: 'CANCEL_REQUESTED' }));
              await fetchBookings();
              Alert.alert('Đã gửi yêu cầu hủy', 'Yêu cầu hủy đơn đã gửi tới Quản trị viên để duyệt và xác nhận hoàn tiền.');
            } catch (e) {
              Alert.alert('Lỗi kết nối', 'Không thể gửi yêu cầu hủy đơn tới máy chủ (:3000). Vui lòng kiểm tra kết nối và thử lại.');
            }
          },
        },
      ]
    );
  };

  const handleCheckOut = (booking: Booking) => {
    Alert.alert(
      'Xác nhận trả phòng',
      `Bạn có muốn hoàn tất thủ tục trả phòng ${booking.roomNumber} không?`,
      [
        { text: 'Chưa', style: 'cancel' },
        {
          text: 'Trả phòng',
          onPress: async () => {
            dispatch(updateBookingStatus({ bookingId: booking.id, status: 'COMPLETED' }));
            dispatch(updateRoomStatus({ roomId: booking.roomId, status: 'CLEANING' }));
            try {
              const res = await fetch(`${API_BASE_URL}/api/bookings/${encodeURIComponent(booking.id)}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  status: 'COMPLETED',
                  bookingCode: booking.bookingCode,
                  roomId: booking.roomId,
                }),
              });
              if (res.ok) await fetchBookings();
            } catch (e) {}
            Alert.alert('Cảm ơn bạn', 'Bạn đã trả phòng thành công! Bộ phận buồng phòng CatHome đã được thông báo.');
          },
        },
      ]
    );
  };

  const handleRequestCleaning = (booking: Booking) => {
    Alert.alert(
      'Yêu Cầu Dọn Buồng Phòng',
      `Bạn đang ở phòng ${booking.roomNumber}. Bạn muốn nhân viên buồng phòng lên thay khăn và dọn phòng ngay bây giờ?`,
      [
        { text: 'Để sau', style: 'cancel' },
        {
          text: 'Gọi dọn phòng',
          onPress: () => {
            Alert.alert(
              'Đã gửi yêu cầu 🧹',
              'Nhân viên CatHome đã tiếp nhận yêu cầu và sẽ có mặt hỗ trợ phòng ' +
                booking.roomNumber +
                ' trong vòng 10-15 phút!'
            );
          },
        },
      ]
    );
  };

  const handleCopyPin = (pin: string, roomNum: string) => {
    Alert.alert(
      'Mã PIN Mở Cửa Tự Động 🐾',
      `Mã số mở cửa phòng ${roomNum} là:\n\n👉  ${pin}#  👈\n\nHướng dẫn: Bạn chạm vào mặt cảm ứng của khóa cửa để sáng đèn, bấm ${pin} rồi kết thúc bằng phím # để mở khóa.`,
      [{ text: 'Đã Hiểu', style: 'default' }]
    );
  };

  const topInset = Platform.OS === 'web' ? 14 : Math.max(insets.top, Platform.OS === 'ios' ? 48 : 24) + 8;

  if (!user) {
    return (
      <View style={[styles.container, { paddingTop: topInset }]}>
        <View style={styles.notLoggedInContainer}>
          <View style={styles.notLoggedInIconWrapper}>
            <Ionicons name="receipt-outline" size={48} color="#EC4899" />
          </View>
          <Text style={styles.notLoggedInTitle}>Bạn Chưa Đăng Nhập</Text>
          <Text style={styles.notLoggedInSubtitle}>
            Vui lòng đăng nhập bằng số điện thoại để tra cứu các đơn đặt phòng, xem mã khóa số PIN 24/7 và hóa đơn lưu trú tại CatHome 🐾.
          </Text>
          <TouchableOpacity
            style={styles.btnNotLoggedInLogin}
            onPress={() => setShowAuthModal(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="log-in-outline" size={18} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.btnNotLoggedInLoginText}>Đăng Nhập</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnExploreRooms}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Text style={styles.btnExploreRoomsText}>Khám Phá Phòng Homestay</Text>
          </TouchableOpacity>
        </View>

        <AuthModal
          visible={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Top Header An Toàn Tai Thỏ */}
      <View style={styles.screenHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={styles.headerIconCircle}>
            <Ionicons name="receipt" size={20} color="#EC4899" />
          </View>
          <View>
            <Text style={styles.screenTitle}>Đơn Đặt Phòng Của Tôi 🐾</Text>
            <Text style={styles.screenSubtitle}>
              {userBookings.length} đơn đặt • Mã số mở cửa tự động 24/7
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.btnRefresh} onPress={onRefresh}>
          <Ionicons name="refresh" size={18} color="#EC4899" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={userBookings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#EC4899']}
            tintColor="#EC4899"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#F472B6" />
            <Text style={styles.emptyText}>Bạn chưa có đơn đặt phòng nào tại CatHome</Text>
            <CustomButton
              title="Khám phá phòng ngay 🎬"
              onPress={() => navigation.navigate('HomeTab')}
              style={{ marginTop: 16 }}
            />
          </View>
        }
        renderItem={({ item }) => {
          const foodList = Array.isArray(item.foodItems) ? item.foodItems : [];
          const hasVoucher = Boolean(item.voucherCode && item.discountAmount && item.discountAmount > 0);

          return (
            <View style={styles.card}>
              {/* Header của Đơn */}
              <View style={styles.cardHeader}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.codeText}>#{item.bookingCode}</Text>
                    {item.rentalType === 'HOURLY' ? (
                      <View style={styles.rentalTypeBadge}>
                        <Ionicons name="time-outline" size={11} color="#BE185D" />
                        <Text style={styles.rentalTypeBadgeText}>Theo Giờ ({item.hours || 2}h)</Text>
                      </View>
                    ) : (
                      <View style={[styles.rentalTypeBadge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                        <Ionicons name="moon-outline" size={11} color="#1D4ED8" />
                        <Text style={[styles.rentalTypeBadgeText, { color: '#1D4ED8' }]}>Qua đêm / Buổi</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.roomTitle}>P.{item.roomNumber} - {item.roomName}</Text>
                </View>
                <StatusBadge status={item.status} type="booking" />
              </View>

              <View style={styles.cardBody}>
                {/* Thời gian Check-in / Check-out */}
                <View style={styles.infoRow}>
                  <Ionicons name="calendar-outline" size={16} color="#BE185D" />
                  <Text style={styles.infoText}>
                    {item.checkInTime ? `${item.checkInTime} ➔ ${item.checkOutTime}` : `${item.checkInDate} ➔ ${item.checkOutDate}`}
                    {item.rentalType !== 'HOURLY' && item.nights ? ` (${item.nights} đêm)` : ''}
                  </Text>
                </View>

                {/* Danh sách đồ ăn/uống đặt trước */}
                {foodList.length > 0 && (
                  <View style={styles.foodOrderedBox}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <Ionicons name="fast-food-outline" size={15} color="#BE185D" />
                      <Text style={styles.foodOrderedTitle}>Đồ ăn & Nước uống đặt trước:</Text>
                    </View>
                    <View style={styles.foodPillWrapper}>
                      {foodList.map((f: any, idx: number) => (
                        <View key={idx} style={styles.foodPillItem}>
                          <Text style={styles.foodPillText}>
                            {f.name} <Text style={{ fontWeight: '900', color: '#BE185D' }}>x{f.quantity}</Text>
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Dịch vụ bổ sung */}
                {(item.dailyCleaning || item.laundryService) && (
                  <View style={styles.servicesBox}>
                    {item.dailyCleaning && (
                      <View style={styles.serviceRow}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" />
                        <Text style={styles.serviceRowText}>Dọn phòng hàng ngày (Miễn phí)</Text>
                      </View>
                    )}
                    {item.laundryService && (
                      <View style={styles.serviceRow}>
                        <Ionicons name="shirt-outline" size={14} color="#2563EB" />
                        <Text style={styles.serviceRowText}>Dịch vụ giặt là sấy thơm (+35.000đ)</Text>
                      </View>
                    )}
                  </View>
                )}

                {/* Voucher đã áp dụng */}
                {hasVoucher && (
                  <View style={styles.voucherAppliedRow}>
                    <Ionicons name="pricetag" size={14} color="#EC4899" />
                    <Text style={styles.voucherAppliedText}>
                      Đã áp mã voucher <Text style={{ fontWeight: '900' }}>{item.voucherCode}</Text>: -{formatVND(item.discountAmount!)}
                    </Text>
                  </View>
                )}

                {/* Tổng tiền & Trạng thái thanh toán */}
                <View style={styles.totalRow}>
                  <View>
                    <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
                    <Text style={styles.priceHighlight}>{formatVND(item.totalPrice)}</Text>
                  </View>
                  <View
                    style={[
                      styles.paymentBadge,
                      {
                        backgroundColor:
                          item.paymentStatus === 'REFUNDED'
                            ? '#F3E8FF'
                            : item.paymentStatus === 'PAID'
                            ? '#D1FAE5'
                            : item.paymentStatus === 'PENDING'
                            ? '#FEF3C7'
                            : '#FEE2E2',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.paymentText,
                        {
                          color:
                            item.paymentStatus === 'REFUNDED'
                              ? '#6B21A8'
                              : item.paymentStatus === 'PAID'
                              ? '#065F46'
                              : item.paymentStatus === 'PENDING'
                              ? '#B45309'
                              : '#991B1B',
                        },
                      ]}
                    >
                      {item.paymentStatus === 'REFUNDED'
                        ? '💸 ĐÃ HOÀN TIỀN'
                        : item.paymentStatus === 'PAID'
                        ? '✓ ĐÃ THANH TOÁN'
                        : item.paymentStatus === 'PENDING'
                        ? '⏱ ĐANG ĐỐI SOÁT'
                        : 'CHƯA THANH TOÁN'}
                    </Text>
                  </View>
                </View>

                {/* Trạng thái Hủy: Đang chờ Admin duyệt hủy & hoàn tiền */}
                {item.status === 'CANCEL_REQUESTED' && (
                  <View style={[styles.pendingCheckInBox, { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' }]}>
                    <Ionicons name="hourglass-outline" size={20} color="#B45309" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pendingCheckInText, { color: '#B45309', fontWeight: '800' }]}>
                        ⏳ Đã Gửi Yêu Cầu Hủy — Chờ Quản Trị Viên Duyệt & Hoàn Tiền
                      </Text>
                      <Text style={{ fontSize: 11, color: '#92400E', marginTop: 2 }}>
                        Quản trị viên đã nhận được yêu cầu hủy đơn và đang thực hiện duyệt hoàn tiền cho bạn.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Trạng thái Đã duyệt hủy & hoàn tiền */}
                {item.status === 'CANCELLED' && item.paymentStatus === 'REFUNDED' && (
                  <View style={[styles.pendingCheckInBox, { backgroundColor: '#FAF5FF', borderColor: '#E9D5FF' }]}>
                    <Ionicons name="checkmark-done-circle" size={20} color="#7E22CE" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pendingCheckInText, { color: '#6B21A8', fontWeight: '800' }]}>
                        💸 Đã Duyệt Hủy Đơn & Hoàn Lại Tiền Thành Công
                      </Text>
                      <Text style={{ fontSize: 11, color: '#7E22CE', marginTop: 2 }}>
                        Quản trị viên CatHome đã duyệt hủy đơn và xác nhận hoàn lại {formatVND(item.totalPrice)} cho bạn.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Trạng thái 1: Đang chờ Admin/Nhân viên duyệt CCCD */}
                {(item.status === ('PENDING_ID' as any) || item.status === ('PENDING_APPROVAL' as any)) && (
                  <View style={[styles.pendingCheckInBox, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                    <Ionicons name="time" size={20} color="#B45309" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pendingCheckInText, { color: '#B45309', fontWeight: '800' }]}>
                        ⏳ Đang Chờ Quản Trị Viên Duyệt CCCD
                      </Text>
                      <Text style={{ fontSize: 11, color: '#92400E', marginTop: 2 }}>
                        Sau khi duyệt CCCD, nút thanh toán VietQR sẽ kích hoạt để bạn quét mã chuyển khoản {formatVND(item.totalPrice)}.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Trạng thái 2: Đã duyệt CCCD - Sẵn sàng thanh toán */}
                {item.paymentStatus === 'UNPAID' &&
                  (item.status === ('AWAITING_PAYMENT' as any) || item.status === 'CONFIRMED') && (
                  <View style={[styles.pendingCheckInBox, { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}>
                    <Ionicons name="checkmark-circle" size={20} color="#DB2777" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pendingCheckInText, { color: '#831843', fontWeight: '800' }]}>
                        🎉 CCCD Đã Duyệt! Sẵn Sàng Thanh Toán
                      </Text>
                      <Text style={{ fontSize: 11, color: '#9D174D', marginTop: 2 }}>
                        Bấm nút "Thanh Toán VietQR" bên dưới để chuyển khoản đúng số tiền {formatVND(item.totalPrice)} và nhận mã mở cửa 24/7!
                      </Text>
                    </View>
                  </View>
                )}

                {/* Trạng thái 3: Đã thanh toán hoặc Đang lưu trú - Hiện mã PIN mở khóa phòng thông minh */}
                {(item.paymentStatus === 'PAID' || item.status === 'CHECKED_IN') &&
                  item.status !== 'CANCEL_REQUESTED' &&
                  item.status !== 'CANCELLED' && (
                  <View style={styles.keyBox}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="key" size={20} color="#EC4899" />
                        <Text style={styles.keyLabel}>Mã số mở cửa P.{item.roomNumber}:</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.btnCopyPinInline}
                        onPress={() => handleCopyPin(item.doorPinCode, item.roomNumber)}
                      >
                        <Ionicons name="copy-outline" size={13} color="#EC4899" />
                        <Text style={styles.btnCopyPinInlineText}>Sao chép</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.pinValueRow}>
                      <Text style={styles.keyPin}>{item.doorPinCode}#</Text>
                    </View>
                    <Text style={styles.keyHint}>
                      Chạm sáng màn hình cảm ứng khóa, gõ {item.doorPinCode} và bấm phím # để mở cửa.
                    </Text>
                  </View>
                )}
              </View>

              {/* Hàng nút hành động */}
              <View style={styles.cardActions}>
                {/* Nút MỞ QR THANH TOÁN */}
                {item.paymentStatus === 'UNPAID' &&
                  (item.status === ('AWAITING_PAYMENT' as any) || item.status === 'CONFIRMED') && (
                  <TouchableOpacity
                    style={styles.btnActionPayQr}
                    onPress={() => setSelectedBookingForQr(item)}
                  >
                    <Ionicons name="qr-code" size={17} color="#FFF" />
                    <Text style={styles.btnActionPayQrText}>
                      Thanh Toán VietQR ({formatVND(item.totalPrice)})
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Nút yêu cầu dọn phòng nếu đang ở */}
                {item.status === 'CHECKED_IN' && (
                  <TouchableOpacity
                    style={styles.btnActionClean}
                    onPress={() => handleRequestCleaning(item)}
                  >
                    <Ionicons name="sparkles" size={15} color="#059669" />
                    <Text style={styles.btnActionCleanText}>Yêu cầu dọn buồng</Text>
                  </TouchableOpacity>
                )}

                {/* Nếu đang ở hoặc đã thanh toán: Nút trả phòng */}
                {(item.status === 'CHECKED_IN' || (item.status === 'CONFIRMED' && item.paymentStatus === 'PAID')) && (
                  <TouchableOpacity
                    style={styles.btnActionCheckOut}
                    onPress={() => handleCheckOut(item)}
                  >
                    <Ionicons name="exit-outline" size={15} color="#BE185D" />
                    <Text style={styles.btnActionCheckOutText}>Trả phòng</Text>
                  </TouchableOpacity>
                )}

                {/* Nút Hotline Zalo */}
                <TouchableOpacity
                  style={styles.btnActionZalo}
                  onPress={() => Linking.openURL('https://zalo.me/0389936623')}
                >
                  <Ionicons name="chatbubbles-outline" size={16} color="#DB2777" />
                </TouchableOpacity>

                {/* Nút Hủy đơn */}
                {item.status !== 'CANCELLED' &&
                  item.status !== 'CANCEL_REQUESTED' &&
                  item.status !== 'COMPLETED' && (
                  <TouchableOpacity
                    style={styles.cancelLink}
                    onPress={() => handleCancelBooking(item)}
                  >
                    <Text style={styles.cancelLinkText}>Hủy</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
      />

      {/* Modal VietQR nếu bấm xem mã thanh toán */}
      {selectedBookingForQr && (
        <VietQrModal
          visible={!!selectedBookingForQr}
          amount={selectedBookingForQr.totalPrice}
          bookingCode={selectedBookingForQr.bookingCode}
          onClose={() => setSelectedBookingForQr(null)}
          onConfirmPayment={async () => {
            const bookingId = selectedBookingForQr.id;
            dispatch(
              updatePaymentStatus({
                bookingId,
                paymentStatus: 'PENDING',
              })
            );
            try {
              await fetch(`${API_BASE_URL}/api/bookings/${encodeURIComponent(bookingId)}/payment`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  paymentStatus: 'PENDING',
                  bookingCode: selectedBookingForQr.bookingCode,
                }),
              });
            } catch (e) {}
            setSelectedBookingForQr(null);
            Alert.alert(
              'Đã Xác Nhận Chuyển Khoản!',
              'Hệ thống đang đối soát với tài khoản Vietcombank của CatHome. Ngay khi Admin xác nhận, mã mở cửa thông minh sẽ kích hoạt tại đây!'
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FCE7F3',
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  screenTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
  },
  screenSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  btnRefresh: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 15,
    color: '#831843',
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  codeText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#EC4899',
    letterSpacing: 0.5,
  },
  rentalTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#FBCFE8',
  },
  rentalTypeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#BE185D',
  },
  roomTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 3,
  },
  cardBody: {
    gap: 8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
    flex: 1,
  },
  foodOrderedBox: {
    backgroundColor: '#FFF5F8',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  foodOrderedTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
  },
  foodPillWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  foodPillItem: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#FCE7F3',
  },
  foodPillText: {
    fontSize: 11,
    color: '#334155',
  },
  servicesBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 8,
    gap: 4,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  serviceRowText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  voucherAppliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  voucherAppliedText: {
    fontSize: 12,
    color: '#BE185D',
    fontWeight: '600',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#FDF2F8',
  },
  totalLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  priceHighlight: {
    fontSize: 17,
    fontWeight: '900',
    color: '#EC4899',
  },
  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentText: {
    fontSize: 11,
    fontWeight: '800',
  },
  keyBox: {
    backgroundColor: '#FDF2F8',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    marginTop: 6,
  },
  keyLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#831843',
  },
  btnCopyPinInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#FCE7F3',
  },
  btnCopyPinInlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  pinValueRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  keyPin: {
    fontSize: 26,
    fontWeight: '900',
    color: '#BE185D',
    letterSpacing: 4,
  },
  keyHint: {
    fontSize: 11,
    color: '#9D4C6E',
    textAlign: 'center',
    lineHeight: 16,
  },
  pendingCheckInBox: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  pendingCheckInText: {
    fontSize: 12,
    lineHeight: 16,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#FDF2F8',
    paddingTop: 12,
  },
  btnActionPayQr: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EC4899',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  btnActionPayQrText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  btnActionClean: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  btnActionCleanText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  btnActionCheckOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  btnActionCheckOutText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#BE185D',
  },
  btnActionZalo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  cancelLink: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cancelLinkText: {
    fontSize: 12,
    color: '#E11D48',
    fontWeight: '700',
  },
  notLoggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFF5F8',
  },
  notLoggedInIconWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 2,
    borderColor: '#FCE7F3',
  },
  notLoggedInTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 10,
    textAlign: 'center',
  },
  notLoggedInSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  btnNotLoggedInLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EC4899',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    width: '100%',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  btnNotLoggedInLoginText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  btnExploreRooms: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  btnExploreRoomsText: {
    color: '#DB2777',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
