import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Modal,
  TextInput,
  Platform,
  Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { addBooking } from '../../redux/slices/bookingSlice';
import { updateRoomStatus } from '../../redux/slices/roomSlice';
import { COLORS } from '../../constants/colors';
import { formatVND } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { AuthModal } from '../../components/AuthModal';
import { Ionicons } from '@expo/vector-icons';
import { Booking, Room } from '../../types';
import { API_BASE_URL } from '../../constants/apiConfig';

interface Props {
  route: any;
  navigation: any;
}

const CHECK_IN_HOURS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];

const FOOD_MENU = [
  { id: 'f1', name: 'Bắp rang bơ Caramel', price: 25000, icon: '🍿', desc: 'Thơm lừng, nóng giòn chuẩn vị CGV' },
  { id: 'f2', name: 'Combo 2 Lon Coca Cola', price: 20000, icon: '🥤', desc: 'Ướp lạnh mát rượi giải khát' },
  { id: 'f3', name: "Bim bim khoai tây Lay's", price: 15000, icon: '🥔', desc: 'Vị tảo biển / phô mai giòn rụm' },
  { id: 'f4', name: 'Set Bò Khô miếng vắt chanh', price: 45000, icon: '🥩', desc: 'Đặc sản cay ngọt nhâm nhi xem phim' },
  { id: 'f5', name: 'Trà đào cam sả thanh mát', price: 30000, icon: '🍹', desc: 'Pha chế tươi mát, thơm ngọt' },
  { id: 'f6', name: 'Bia Tiger / Bia Heineken', price: 25000, icon: '🍺', desc: 'Lon ướp lạnh trong minibar' },
];

export const RoomDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const { room }: { room: Room } = route.params;
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.currentUser);

  // 1. Lựa chọn hình thức thuê
  const [rentalType, setRentalType] = useState<'HOURLY' | 'OVERNIGHT' | 'DAILY'>('HOURLY');
  
  // 2. Thời gian theo giờ
  const [selectedCheckInTime, setSelectedCheckInTime] = useState('14:00');
  const [hours, setHours] = useState(2); // Mặc định 2 tiếng

  // 3. Thời gian theo ngày
  const [nights, setNights] = useState(1);

  // 4. Đặt trước đồ ăn & nước uống
  const [foodOrders, setFoodOrders] = useState<{ [id: string]: number }>({});

  // 5. Dịch vụ bổ sung
  const [dailyCleaning, setDailyCleaning] = useState(false); // Dọn phòng mỗi ngày (Miễn phí)
  const [laundryService, setLaundryService] = useState(false); // Giặt là (+35.000đ)

  // 6. Voucher giảm giá
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<any>(null);

  // 7. Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCccdModal, setShowCccdModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 8. CCCD Form Data
  const [cccdNumber, setCccdNumber] = useState('030201008899');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [frontCccdPhoto, setFrontCccdPhoto] = useState(
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600'
  );
  const [backCccdPhoto, setBackCccdPhoto] = useState(
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600'
  );

  // ==================== CÔNG THỨC TÍNH GIÁ CHUẨN ====================
  const baseFirstHourPrice =
    room.type === 'SUITE'
      ? 160000
      : room.type === 'DELUXE'
      ? 140000
      : 120000;

  const baseOvernightPrice =
    room.type === 'SUITE'
      ? 550000
      : room.type === 'DELUXE'
      ? 420000
      : 350000;

  let baseRoomPrice = 0;
  let calculatedCheckOutTime = '';

  if (rentalType === 'HOURLY') {
    const additionalHours = Math.max(0, hours - 1);
    baseRoomPrice = baseFirstHourPrice + additionalHours * 30000;

    // Tính giờ trả phòng dự kiến
    const [h, m] = selectedCheckInTime.split(':').map(Number);
    const endH = (h + hours) % 24;
    calculatedCheckOutTime = `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  } else if (rentalType === 'OVERNIGHT') {
    baseRoomPrice = baseOvernightPrice;
    calculatedCheckOutTime = '11:00 hôm sau';
  } else {
    baseRoomPrice = room.pricePerNight * nights;
    calculatedCheckOutTime = '12:00 ngày kết thúc';
  }

  // Tổng tiền đồ ăn / thức uống đặt trước
  const foodTotal = Object.entries(foodOrders).reduce((sum, [fId, qty]) => {
    const item = FOOD_MENU.find((m) => m.id === fId);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  // Dịch vụ giặt là
  const laundryPrice = laundryService ? 35000 : 0;

  // Tổng trước voucher
  const subTotal = baseRoomPrice + foodTotal + laundryPrice;

  // Tính số tiền được khấu trừ bởi Voucher
  let voucherDiscount = 0;
  if (appliedVoucher) {
    if (appliedVoucher.discount_type === 'PERCENT') {
      voucherDiscount = Math.round((baseRoomPrice * appliedVoucher.discount_value) / 100);
    } else {
      voucherDiscount = Math.min(baseRoomPrice, appliedVoucher.discount_value);
    }
  }

  // Tổng thanh toán cuối cùng sau khi khấu trừ voucher
  const finalTotalPrice = Math.max(0, subTotal - voucherDiscount);

  // Xử lý áp dụng mã Voucher
  const handleApplyVoucher = (codeToApply?: string) => {
    const code = (codeToApply || voucherCodeInput).trim().toUpperCase();
    if (!code) {
      Alert.alert('Lỗi', 'Vui lòng nhập mã voucher!');
      return;
    }

    // Voucher bạn mới tự sinh (hiệu lực đúng 2 tiếng)
    if (code.startsWith('BANMOI')) {
      if (user?.welcomeVoucher?.expires_at) {
        const expTime = new Date(user.welcomeVoucher.expires_at).getTime();
        if (Date.now() > expTime) {
          Alert.alert(
            'Mã Hết Hạn',
            'Rất tiếc! Mã voucher bạn mới chỉ có hiệu lực trong vòng 2 tiếng kể từ khi tạo tài khoản và hiện đã hết hạn sử dụng.'
          );
          return;
        }
      }
      setAppliedVoucher({
        code,
        title: 'Quà Tặng Bạn Mới - Giảm 20%',
        discount_type: 'PERCENT',
        discount_value: 20,
      });
      setVoucherCodeInput('');
      Alert.alert('Thành công', `Đã áp dụng mã "${code}"! Giảm 20% tiền phòng.`);
      return;
    }

    if (code === 'CATHOMECLUB' || code === 'DIDICHOICHI') {
      setAppliedVoucher({
        code,
        title: 'Thành viên thân thiết CatHome',
        discount_type: 'PERCENT',
        discount_value: 15,
      });
      setVoucherCodeInput('');
      Alert.alert('Thành công', `Đã áp dụng mã "${code}"! Giảm 15% tiền phòng.`);
      return;
    }

    if (code === 'HSSV') {
      setAppliedVoucher({
        code,
        title: 'Học Sinh - Sinh Viên',
        discount_type: 'FIXED',
        discount_value: 30000,
      });
      setVoucherCodeInput('');
      Alert.alert('Thành công', `Đã áp dụng mã "${code}"! Giảm 30.000đ tiền phòng.`);
      return;
    }

    if (code === 'NIGHTCHILL') {
      setAppliedVoucher({
        code,
        title: 'Xem Phim & Qua Đêm',
        discount_type: 'FIXED',
        discount_value: 50000,
      });
      setVoucherCodeInput('');
      Alert.alert('Thành công', `Đã áp dụng mã "${code}"! Giảm 50.000đ tiền phòng.`);
      return;
    }

    // Mã voucher hợp lệ khác
    setAppliedVoucher({
      code,
      title: `Voucher ưu đãi ${code}`,
      discount_type: 'PERCENT',
      discount_value: 10,
    });
    setVoucherCodeInput('');
    Alert.alert('Thành công', `Đã áp dụng mã "${code}"! Giảm 10% tiền phòng.`);
  };

  // Cập nhật số lượng đồ ăn
  const updateFoodQty = (id: string, delta: number) => {
    setFoodOrders((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      const updated = { ...prev };
      if (next === 0) {
        delete updated[id];
      } else {
        updated[id] = next;
      }
      return updated;
    });
  };

  // Xử lý bấm Đặt phòng
  const handleProceedBooking = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (room.status !== 'AVAILABLE') {
      Alert.alert('Thông báo', 'Phòng này hiện đang có khách hoặc đang dọn dẹp, vui lòng chọn phòng trống khác!');
      return;
    }

    // Điền sẵn thông tin người dùng nếu có
    if (!customerName) setCustomerName(user.name);
    if (!customerPhone) setCustomerPhone(user.phone);

    // Mở bước 1: Chụp/Gửi mặt trước và mặt sau CCCD
    setShowCccdModal(true);
  };

  // Xác nhận nộp CCCD và gửi đơn chờ duyệt
  const handleSubmitBookingWithCccd = async () => {
    if (!cccdNumber.trim() || cccdNumber.trim().length < 9) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập số Căn cước công dân (CCCD / Định danh) hợp lệ!');
      return;
    }

    if (!frontCccdPhoto || !backCccdPhoto) {
      Alert.alert('Thiếu ảnh CCCD', 'Vui lòng cung cấp đủ cả ảnh mặt trước và mặt sau CCCD để nộp công an phường!');
      return;
    }

    setIsSubmitting(true);

    const randomCode = `STAY-${Math.floor(10000 + Math.random() * 90000)}`;
    const randomPin = `${Math.floor(100000 + Math.random() * 900000)}`;
    const today = new Date().toISOString().split('T')[0];

    const orderedFoods = Object.entries(foodOrders)
      .filter(([_, qty]) => qty > 0)
      .map(([fId, qty]) => {
        const item = FOOD_MENU.find((m) => m.id === fId);
        return { id: fId, name: item?.name || fId, price: item?.price || 0, quantity: qty };
      });

    const bookingPayload = {
      id: `bk-${Date.now()}`,
      bookingCode: randomCode,
      customerId: user?.id || 'cust-1',
      customerName: customerName.trim() || user?.name || 'Khách Hàng',
      customerPhone: customerPhone.trim() || user?.phone || '0912345678',
      customerCccd: cccdNumber.trim(),
      cccdFrontPhoto: frontCccdPhoto,
      cccdBackPhoto: backCccdPhoto,
      roomId: room.id,
      roomNumber: room.roomNumber,
      roomName: room.name,
      checkInDate: today,
      checkOutDate: rentalType === 'DAILY' ? `2026-11-${String(Number(today.split('-')[2]) + nights).padStart(2, '0')}` : today,
      nights: rentalType === 'DAILY' ? nights : rentalType === 'OVERNIGHT' ? 1 : 0,
      rentalType,
      checkInTime: rentalType === 'HOURLY' ? selectedCheckInTime : rentalType === 'OVERNIGHT' ? '21:00' : '14:00',
      checkOutTime: calculatedCheckOutTime,
      hours: rentalType === 'HOURLY' ? hours : 0,
      totalPrice: finalTotalPrice,
      voucherCode: appliedVoucher ? appliedVoucher.code : '',
      discountAmount: voucherDiscount,
      foodItems: orderedFoods,
      dailyCleaning,
      laundryService,
      status: 'PENDING_ID' as any, // Chờ Admin / Nhân viên duyệt CCCD
      paymentStatus: 'UNPAID' as any,
      doorPinCode: randomPin,
      createdAt: new Date().toISOString(),
    };

    try {
      // Gửi lên Backend REST API
      await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });
    } catch (e) {
      console.log('Lỗi gửi API, lưu vào Redux state:', e);
    }

    // Cập nhật Redux Store
    dispatch(addBooking(bookingPayload));
    dispatch(updateRoomStatus({ roomId: room.id, status: 'OCCUPIED' }));

    setIsSubmitting(false);
    setShowCccdModal(false);

    Alert.alert(
      '🐾 Gửi Đơn Đặt Phòng Thành Công!',
      `Hồ sơ đặt phòng và ảnh CCCD 2 mặt của bạn đã được chuyển tới Admin CatHome.\n\nSau khi duyệt thông tin, hệ thống sẽ mở mã QR Vietcombank để bạn thanh toán đúng ${formatVND(finalTotalPrice)} và nhận mã mở cửa 24/7!`,
      [
        {
          text: 'Xem Đơn Phòng Của Tôi',
          onPress: () => {
            navigation.navigate('MainTabs', { screen: 'MyBookingsTab' });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hình ảnh phòng */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: room.images[0] }} style={styles.image} resizeMode="cover" />
          <TouchableOpacity
            style={[styles.backBtn, { top: Math.max(insets.top, 24) + 8 }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#831843" />
          </TouchableOpacity>
          <View style={styles.badgeOverlay}>
            <StatusBadge status={room.status} type="room" />
          </View>
        </View>

        <View style={styles.content}>
          {/* Header Thông tin phòng */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.tagPaw}>
                <Ionicons name="paw" size={12} color="#EC4899" />
                <Text style={styles.tagPawText}>CatHome Cinema Room</Text>
              </View>
              <Text style={styles.roomNumber}>Phòng {room.roomNumber}</Text>
              <Text style={styles.name}>{room.name}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.priceValue}>{formatVND(room.pricePerNight)}</Text>
              <Text style={styles.priceUnit}>/ ngày đêm</Text>
            </View>
          </View>

          {/* 3 Thẻ Đặc Điểm Nổi Bật */}
          <View style={styles.quickInfoRow}>
            <View style={styles.quickInfoCard}>
              <Ionicons name="film" size={20} color="#EC4899" />
              <Text style={styles.quickInfoTitle}>Màn Chiếu</Text>
              <Text style={styles.quickInfoValue}>200" Netflix</Text>
            </View>
            <View style={styles.quickInfoCard}>
              <Ionicons name="people" size={20} color="#EC4899" />
              <Text style={styles.quickInfoTitle}>Sức chứa</Text>
              <Text style={styles.quickInfoValue}>{room.capacity} người</Text>
            </View>
            <View style={styles.quickInfoCard}>
              <Ionicons name="key" size={20} color="#EC4899" />
              <Text style={styles.quickInfoTitle}>Mã khóa số</Text>
              <Text style={styles.quickInfoValue}>Smart Lock 24/7</Text>
            </View>
          </View>

          {/* ============================================================== */}
          {/* BƯỚC 1: CHỌN HÌNH THỨC THUÊ: THEO GIỜ / BUỔI / NGÀY */}
          {/* ============================================================== */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionCardTitle}>1. Chọn Hình Thức Thuê Phòng</Text>
            <Text style={styles.sectionCardSub}>Linh hoạt theo giờ xem phim, qua đêm chill hoặc cả ngày</Text>

            <View style={styles.rentalTypeRow}>
              <TouchableOpacity
                style={[
                  styles.rentalTypeBtn,
                  rentalType === 'HOURLY' && styles.rentalTypeBtnActive,
                ]}
                onPress={() => setRentalType('HOURLY')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={rentalType === 'HOURLY' ? '#EC4899' : '#64748B'}
                />
                <Text
                  style={[
                    styles.rentalTypeBtnText,
                    rentalType === 'HOURLY' && styles.rentalTypeBtnTextActive,
                  ]}
                >
                  Thuê Theo Giờ
                </Text>
                <Text style={styles.rentalTypeSubBadge}>Từ {formatVND(baseFirstHourPrice)}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.rentalTypeBtn,
                  rentalType === 'OVERNIGHT' && styles.rentalTypeBtnActive,
                ]}
                onPress={() => setRentalType('OVERNIGHT')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="moon-outline"
                  size={20}
                  color={rentalType === 'OVERNIGHT' ? '#EC4899' : '#64748B'}
                />
                <Text
                  style={[
                    styles.rentalTypeBtnText,
                    rentalType === 'OVERNIGHT' && styles.rentalTypeBtnTextActive,
                  ]}
                >
                  Theo Buổi / Qua Đêm
                </Text>
                <Text style={styles.rentalTypeSubBadge}>21h00 - 11h00</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.rentalTypeBtn,
                  rentalType === 'DAILY' && styles.rentalTypeBtnActive,
                ]}
                onPress={() => setRentalType('DAILY')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={rentalType === 'DAILY' ? '#EC4899' : '#64748B'}
                />
                <Text
                  style={[
                    styles.rentalTypeBtnText,
                    rentalType === 'DAILY' && styles.rentalTypeBtnTextActive,
                  ]}
                >
                  Thuê Nguyên Ngày
                </Text>
                <Text style={styles.rentalTypeSubBadge}>14h00 - 12h00</Text>
              </TouchableOpacity>
            </View>

            {/* Chi tiết khi chọn THUÊ THEO GIỜ */}
            {rentalType === 'HOURLY' && (
              <View style={styles.timeConfigBox}>
                <View style={styles.configSubRow}>
                  <Text style={styles.configSubLabel}>Chọn Giờ Check-in:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hoursScroll}>
                    {CHECK_IN_HOURS.map((hStr) => (
                      <TouchableOpacity
                        key={hStr}
                        style={[
                          styles.hourPill,
                          selectedCheckInTime === hStr && styles.hourPillActive,
                        ]}
                        onPress={() => setSelectedCheckInTime(hStr)}
                      >
                        <Text
                          style={[
                            styles.hourPillText,
                            selectedCheckInTime === hStr && styles.hourPillTextActive,
                          ]}
                        >
                          {hStr}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Số giờ muốn ở */}
                <View style={styles.stepperWrap}>
                  <View>
                    <Text style={styles.stepperTitle}>Số Giờ Thuê Phòng:</Text>
                    <Text style={styles.stepperSub}>
                      Giờ ra dự kiến: <Text style={{ fontWeight: '800', color: '#EC4899' }}>{calculatedCheckOutTime}</Text>
                    </Text>
                  </View>
                  <View style={styles.stepperControls}>
                    <TouchableOpacity
                      style={styles.btnStep}
                      onPress={() => setHours(Math.max(1, hours - 1))}
                    >
                      <Ionicons name="remove" size={18} color="#831843" />
                    </TouchableOpacity>
                    <Text style={styles.stepNum}>{hours} tiếng</Text>
                    <TouchableOpacity
                      style={styles.btnStep}
                      onPress={() => setHours(Math.min(10, hours + 1))}
                    >
                      <Ionicons name="add" size={18} color="#831843" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* BẢNG CHI TIẾT TÍNH GIÁ TIỀN PHÒNG */}
                <View style={styles.formulaCard}>
                  <View style={styles.formulaRow}>
                    <Text style={styles.formulaLabel}>• Giờ đầu tiên (Giá niêm yết):</Text>
                    <Text style={styles.formulaVal}>{formatVND(baseFirstHourPrice)}</Text>
                  </View>
                  {hours > 1 && (
                    <View style={styles.formulaRow}>
                      <Text style={styles.formulaLabel}>
                        • Thêm {hours - 1} giờ tiếp theo ({hours - 1} x 30.000đ):
                      </Text>
                      <Text style={[styles.formulaVal, { color: '#059669' }]}>
                        +{formatVND((hours - 1) * 30000)}
                      </Text>
                    </View>
                  )}
                  <View style={[styles.formulaRow, styles.formulaTotalRow]}>
                    <Text style={styles.formulaTotalLabel}>Tiền phòng theo giờ:</Text>
                    <Text style={styles.formulaTotalVal}>{formatVND(baseRoomPrice)}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Chi tiết khi chọn QUA ĐÊM */}
            {rentalType === 'OVERNIGHT' && (
              <View style={styles.timeConfigBox}>
                <View style={styles.formulaCard}>
                  <View style={styles.formulaRow}>
                    <Text style={styles.formulaLabel}>• Khung giờ lưu trú:</Text>
                    <Text style={styles.formulaVal}>21:00 tối → 11:00 trưa hôm sau</Text>
                  </View>
                  <View style={styles.formulaRow}>
                    <Text style={styles.formulaLabel}>• Gói xem phim thâu đêm:</Text>
                    <Text style={styles.formulaVal}>{formatVND(baseOvernightPrice)}</Text>
                  </View>
                  <View style={[styles.formulaRow, styles.formulaTotalRow]}>
                    <Text style={styles.formulaTotalLabel}>Tiền phòng qua đêm:</Text>
                    <Text style={styles.formulaTotalVal}>{formatVND(baseRoomPrice)}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Chi tiết khi chọn NGUYÊN NGÀY */}
            {rentalType === 'DAILY' && (
              <View style={styles.timeConfigBox}>
                <View style={styles.stepperWrap}>
                  <View>
                    <Text style={styles.stepperTitle}>Số Đêm Nghỉ:</Text>
                    <Text style={styles.stepperSub}>Nhận 14:00 - Trả 12:00 hôm sau</Text>
                  </View>
                  <View style={styles.stepperControls}>
                    <TouchableOpacity
                      style={styles.btnStep}
                      onPress={() => setNights(Math.max(1, nights - 1))}
                    >
                      <Ionicons name="remove" size={18} color="#831843" />
                    </TouchableOpacity>
                    <Text style={styles.stepNum}>{nights} đêm</Text>
                    <TouchableOpacity
                      style={styles.btnStep}
                      onPress={() => setNights(nights + 1)}
                    >
                      <Ionicons name="add" size={18} color="#831843" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.formulaCard}>
                  <View style={styles.formulaRow}>
                    <Text style={styles.formulaLabel}>• Giá phòng ({nights} đêm x {formatVND(room.pricePerNight)}):</Text>
                    <Text style={styles.formulaVal}>{formatVND(baseRoomPrice)}</Text>
                  </View>
                  <View style={[styles.formulaRow, styles.formulaTotalRow]}>
                    <Text style={styles.formulaTotalLabel}>Tiền phòng nguyên ngày:</Text>
                    <Text style={styles.formulaTotalVal}>{formatVND(baseRoomPrice)}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ============================================================== */}
          {/* BƯỚC 2: ĐẶT TRƯỚC ĐỒ ĂN & NƯỚC UỐNG PHỤC VỤ TẬN PHÒNG */}
          {/* ============================================================== */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionCardTitle}>2. Đặt Trước Đồ Ăn & Thức Uống 🍿🥤</Text>
                <Text style={styles.sectionCardSub}>Nhân viên chuẩn bị và mang lên phục vụ tận phòng</Text>
              </View>
              {foodTotal > 0 && (
                <View style={styles.foodTotalBadge}>
                  <Text style={styles.foodTotalBadgeText}>+{formatVND(foodTotal)}</Text>
                </View>
              )}
            </View>

            <View style={styles.foodListGrid}>
              {FOOD_MENU.map((item) => {
                const qty = foodOrders[item.id] || 0;
                return (
                  <View key={item.id} style={[styles.foodCardItem, qty > 0 && styles.foodCardItemActive]}>
                    <Text style={styles.foodItemIcon}>{item.icon}</Text>
                    <View style={{ flex: 1, marginHorizontal: 10 }}>
                      <Text style={styles.foodItemName}>{item.name}</Text>
                      <Text style={styles.foodItemDesc}>{item.desc}</Text>
                      <Text style={styles.foodItemPrice}>{formatVND(item.price)}</Text>
                    </View>
                    <View style={styles.foodStepperControls}>
                      {qty > 0 && (
                        <TouchableOpacity style={styles.foodStepBtn} onPress={() => updateFoodQty(item.id, -1)}>
                          <Ionicons name="remove" size={14} color="#831843" />
                        </TouchableOpacity>
                      )}
                      {qty > 0 && <Text style={styles.foodQtyNum}>{qty}</Text>}
                      <TouchableOpacity style={[styles.foodStepBtn, styles.foodStepBtnAdd]} onPress={() => updateFoodQty(item.id, 1)}>
                        <Ionicons name="add" size={14} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ============================================================== */}
          {/* BƯỚC 3: DỊCH VỤ BỔ SUNG: DỌN PHÒNG & GIẶT LÀ */}
          {/* ============================================================== */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionCardTitle}>3. Tùy Chọn Dịch Vụ Bổ Sung 🧺🧹</Text>
            <Text style={styles.sectionCardSub}>Tích chọn dịch vụ để nhân viên chuẩn bị phục vụ chu đáo</Text>

            {/* Dọn phòng mỗi ngày */}
            <View style={styles.serviceItemRow}>
              <View style={[styles.serviceIconBox, { backgroundColor: '#FDF2F8' }]}>
                <Ionicons name="sparkles" size={20} color="#EC4899" />
              </View>
              <View style={{ flex: 1, marginHorizontal: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.serviceItemTitle}>Dọn phòng & thay khăn mỗi ngày</Text>
                  <View style={styles.freeBadge}>
                    <Text style={styles.freeBadgeText}>MIỄN PHÍ</Text>
                  </View>
                </View>
                <Text style={styles.serviceItemDesc}>
                  Nhân viên vệ sinh sạch sẽ, thay ga gối thơm tho và dọn rác mỗi ngày
                </Text>
              </View>
              <Switch
                value={dailyCleaning}
                onValueChange={setDailyCleaning}
                trackColor={{ false: '#E2E8F0', true: '#F472B6' }}
                thumbColor={dailyCleaning ? '#BE185D' : '#FFF'}
              />
            </View>

            <View style={styles.serviceDivider} />

            {/* Dịch vụ giặt là */}
            <View style={styles.serviceItemRow}>
              <View style={[styles.serviceIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="shirt-outline" size={20} color="#3B82F6" />
              </View>
              <View style={{ flex: 1, marginHorizontal: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.serviceItemTitle}>Dịch vụ giặt sấy lấy nhanh</Text>
                  <Text style={styles.serviceCostTag}>+35.000đ</Text>
                </View>
                <Text style={styles.serviceItemDesc}>
                  Giặt xả thơm mát, sấy khô gấp gọn trả tận cửa phòng trong 3 giờ
                </Text>
              </View>
              <Switch
                value={laundryService}
                onValueChange={setLaundryService}
                trackColor={{ false: '#E2E8F0', true: '#60A5FA' }}
                thumbColor={laundryService ? '#2563EB' : '#FFF'}
              />
            </View>
          </View>

          {/* ============================================================== */}
          {/* BƯỚC 4: ÁP DỤNG MÃ VOUCHER GIẢM GIÁ */}
          {/* ============================================================== */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionCardTitle}>4. Mã Ưu Đãi & Voucher Giảm Giá 🎁</Text>
                <Text style={styles.sectionCardSub}>Chọn voucher khả dụng hoặc nhập mã khuyến mãi</Text>
              </View>
              {appliedVoucher && (
                <View style={styles.appliedVoucherBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#059669" />
                  <Text style={styles.appliedVoucherBadgeText}>Đã giảm {formatVND(voucherDiscount)}</Text>
                </View>
              )}
            </View>

            {/* Danh sách các mã gợi ý nhanh */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.voucherPillsScroll}>
              {user?.welcomeVoucher && (
                <TouchableOpacity
                  style={[
                    styles.voucherPill,
                    appliedVoucher?.code === user.welcomeVoucher.code && styles.voucherPillActive,
                    { borderColor: '#F472B6', backgroundColor: '#FFF5F8' }
                  ]}
                  onPress={() => handleApplyVoucher(user.welcomeVoucher.code)}
                >
                  <Ionicons name="gift" size={13} color="#E11D48" />
                  <Text style={[styles.voucherPillText, { color: '#BE185D', fontWeight: '800' }]}>
                    {user.welcomeVoucher.code} (-20% Bạn Mới)
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.voucherPill, appliedVoucher?.code === 'HSSV' && styles.voucherPillActive]}
                onPress={() => handleApplyVoucher('HSSV')}
              >
                <Text style={styles.voucherPillText}>HSSV (-30k)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.voucherPill, appliedVoucher?.code === 'CATHOMECLUB' && styles.voucherPillActive]}
                onPress={() => handleApplyVoucher('CATHOMECLUB')}
              >
                <Text style={styles.voucherPillText}>CATHOMECLUB (-15%)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.voucherPill, appliedVoucher?.code === 'NIGHTCHILL' && styles.voucherPillActive]}
                onPress={() => handleApplyVoucher('NIGHTCHILL')}
              >
                <Text style={styles.voucherPillText}>NIGHTCHILL (-50k)</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Ô nhập mã voucher */}
            <View style={styles.voucherInputRow}>
              <TextInput
                style={styles.voucherInput}
                placeholder="Nhập mã voucher (VD: BANMOI..., HSSV)"
                value={voucherCodeInput}
                onChangeText={setVoucherCodeInput}
                autoCapitalize="characters"
                placeholderTextColor="#94A3B8"
              />
              <TouchableOpacity
                style={styles.btnApplyVoucher}
                onPress={() => handleApplyVoucher()}
              >
                <Text style={styles.btnApplyVoucherText}>Áp Dụng</Text>
              </TouchableOpacity>
            </View>

            {/* Thẻ voucher đã áp dụng thành công */}
            {appliedVoucher && (
              <View style={styles.appliedVoucherCard}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="pricetag" size={16} color="#059669" />
                    <Text style={styles.appliedVoucherCode}>{appliedVoucher.code}</Text>
                    <Text style={styles.appliedVoucherTitle}>- {appliedVoucher.title}</Text>
                  </View>
                  <Text style={styles.appliedVoucherAmountText}>
                    Khấu trừ: -{formatVND(voucherDiscount)} vào tiền phòng
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.btnRemoveVoucher}
                  onPress={() => {
                    setAppliedVoucher(null);
                    Alert.alert('Đã hủy', 'Đã bỏ áp dụng mã voucher.');
                  }}
                >
                  <Ionicons name="close-circle" size={20} color="#DC2626" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* ============================================================== */}
          {/* BẢNG TỔNG KẾT CHI PHÍ CHI TIẾT SAU KHẤU TRỪ VOUCHER */}
          {/* ============================================================== */}
          <View style={[styles.sectionCard, { backgroundColor: '#FFF5F8', borderColor: '#FBCFE8' }]}>
            <Text style={[styles.sectionCardTitle, { color: '#831843' }]}>Bảng Kê Chi Phí Đặt Phòng</Text>
            
            <View style={styles.costBreakdownRow}>
              <Text style={styles.costBreakdownLabel}>
                • Tiền phòng ({rentalType === 'HOURLY' ? `${hours} tiếng` : rentalType === 'OVERNIGHT' ? 'Qua đêm' : `${nights} đêm`}):
              </Text>
              <Text style={styles.costBreakdownVal}>{formatVND(baseRoomPrice)}</Text>
            </View>

            {foodTotal > 0 && (
              <View style={styles.costBreakdownRow}>
                <Text style={styles.costBreakdownLabel}>• Đồ ăn & nước uống đặt trước:</Text>
                <Text style={[styles.costBreakdownVal, { color: '#059669' }]}>+{formatVND(foodTotal)}</Text>
              </View>
            )}

            {laundryService && (
              <View style={styles.costBreakdownRow}>
                <Text style={styles.costBreakdownLabel}>• Dịch vụ giặt là lấy ngay:</Text>
                <Text style={[styles.costBreakdownVal, { color: '#059669' }]}>+{formatVND(35000)}</Text>
              </View>
            )}

            {dailyCleaning && (
              <View style={styles.costBreakdownRow}>
                <Text style={styles.costBreakdownLabel}>• Dọn phòng mỗi ngày:</Text>
                <Text style={[styles.costBreakdownVal, { color: '#059669' }]}>Miễn phí</Text>
              </View>
            )}

            {voucherDiscount > 0 && (
              <View style={styles.costBreakdownRow}>
                <Text style={[styles.costBreakdownLabel, { color: '#DC2626', fontWeight: '800' }]}>
                  • Khấu trừ Voucher ({appliedVoucher.code}):
                </Text>
                <Text style={[styles.costBreakdownVal, { color: '#DC2626', fontWeight: '900' }]}>
                  -{formatVND(voucherDiscount)}
                </Text>
              </View>
            )}

            <View style={styles.costTotalDivider} />

            <View style={styles.costBreakdownRow}>
              <View>
                <Text style={styles.finalTotalLabel}>TỔNG TIỀN PHẢI THANH TOÁN:</Text>
                {voucherDiscount > 0 && (
                  <Text style={styles.originalSubTotalText}>
                    Giá gốc: {formatVND(subTotal)} (Tiết kiệm {formatVND(voucherDiscount)})
                  </Text>
                )}
              </View>
              <Text style={styles.finalTotalVal}>{formatVND(finalTotalPrice)}</Text>
            </View>
          </View>

          {/* Tiện nghi phòng */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionCardTitle}>Tiện Nghi Trong Phòng</Text>
            <View style={styles.amenitiesGrid}>
              {room.amenities.map((item: string, idx: number) => (
                <View key={idx} style={styles.amenityItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#EC4899" />
                  <Text style={styles.amenityText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Mô tả */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionCardTitle}>Mô Tả Không Gian Phim</Text>
            <Text style={styles.descriptionText}>{room.description}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Thanh Thanh Toán Dưới Đáy (Bottom Bar) */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalLabel}>
            {voucherDiscount > 0 ? `Đã giảm ${formatVND(voucherDiscount)}` : 'Tổng tiền thanh toán'}
          </Text>
          <Text style={styles.bottomPrice}>{formatVND(finalTotalPrice)}</Text>
          {voucherDiscount > 0 && (
            <Text style={styles.originalPriceCrossed}>{formatVND(subTotal)}</Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.btnSubmitBooking}
          onPress={handleProceedBooking}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSubmitBookingText}>Tiếp Tục Đặt Phòng ➔</Text>
        </TouchableOpacity>
      </View>

      {/* ============================================================== */}
      {/* MODAL BƯỚC 2: CHỤP / TẢI LÊN MẶT TRƯỚC VÀ MẶT SAU CCCD */}
      {/* ============================================================== */}
      <Modal visible={showCccdModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Xác Thực Căn Cước Công Dân</Text>
                <Text style={styles.modalSubtitle}>Bước bắt buộc để Admin/Nhân viên duyệt đơn trước khi thanh toán</Text>
              </View>
              <TouchableOpacity onPress={() => setShowCccdModal(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18 }}>
              {/* Tóm tắt tiền và phòng */}
              <View style={styles.bookingBriefCard}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.briefRoomName}>Phòng {room.roomNumber} - {room.name}</Text>
                  <Text style={styles.briefTime}>
                    {rentalType === 'HOURLY'
                      ? `Thuê theo giờ: ${selectedCheckInTime} → ${calculatedCheckOutTime} (${hours} tiếng)`
                      : rentalType === 'OVERNIGHT'
                      ? 'Thuê qua đêm (21h00 - 11h00 hôm sau)'
                      : `Thuê ${nights} đêm`}
                  </Text>
                  {foodTotal > 0 && (
                    <Text style={{ fontSize: 11, color: '#059669', marginTop: 2 }}>
                      🍿 Kèm đồ ăn/nước uống: +{formatVND(foodTotal)}
                    </Text>
                  )}
                  {appliedVoucher && (
                    <Text style={{ fontSize: 11, color: '#DC2626', marginTop: 2 }}>
                      🎁 Voucher {appliedVoucher.code}: -{formatVND(voucherDiscount)}
                    </Text>
                  )}
                </View>
                <Text style={styles.briefAmount}>{formatVND(finalTotalPrice)}</Text>
              </View>

              {/* Thông tin định danh */}
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalInputLabel}>Họ và tên khách hàng</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Nguyễn Văn A"
                />
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalInputLabel}>Số điện thoại nhận mã phòng</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  placeholder="0912 345 678"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalInputLabel}>Số Căn Cước Công Dân (12 số CCCD / CMND)</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={cccdNumber}
                  onChangeText={setCccdNumber}
                  placeholder="030201008899"
                  keyboardType="numeric"
                />
              </View>

              {/* Khu vực chụp 2 mặt CCCD */}
              <Text style={[styles.modalInputLabel, { marginTop: 10, color: '#831843' }]}>
                📸 Ảnh 2 Mặt Căn Cước Công Dân (Bắt buộc)
              </Text>

              <View style={styles.cccdGrid}>
                {/* Mặt trước */}
                <View style={styles.cccdBox}>
                  <Text style={styles.cccdBoxTitle}>1. Mặt Trước (Có ảnh & Chip)</Text>
                  <Image source={{ uri: frontCccdPhoto }} style={styles.cccdPreviewImg} resizeMode="cover" />
                  <TouchableOpacity
                    style={styles.btnChangeCccd}
                    onPress={() => {
                      Alert.alert('Chụp ảnh CCCD', 'Đã chụp / chọn ảnh mặt trước thành công!');
                    }}
                  >
                    <Ionicons name="camera" size={14} color="#FFF" style={{ marginRight: 4 }} />
                    <Text style={styles.btnChangeCccdText}>Đổi Ảnh Trước</Text>
                  </TouchableOpacity>
                </View>

                {/* Mặt sau */}
                <View style={styles.cccdBox}>
                  <Text style={styles.cccdBoxTitle}>2. Mặt Sau (Có vân tay)</Text>
                  <Image source={{ uri: backCccdPhoto }} style={styles.cccdPreviewImg} resizeMode="cover" />
                  <TouchableOpacity
                    style={styles.btnChangeCccd}
                    onPress={() => {
                      Alert.alert('Chụp ảnh CCCD', 'Đã chụp / chọn ảnh mặt sau thành công!');
                    }}
                  >
                    <Ionicons name="camera" size={14} color="#FFF" style={{ marginRight: 4 }} />
                    <Text style={styles.btnChangeCccdText}>Đổi Ảnh Sau</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.policyNotice}>
                <Ionicons name="shield-checkmark" size={18} color="#059669" />
                <Text style={styles.policyNoticeText}>
                  CatHome cam kết bảo mật 100% dữ liệu CCCD của bạn theo quy định, chỉ chuyển dữ liệu tới Công an phường để khai báo lưu trú hợp pháp.
                </Text>
              </View>

              {/* Nút nộp đơn */}
              <TouchableOpacity
                style={[styles.btnFinalSubmit, isSubmitting && { opacity: 0.6 }]}
                onPress={handleSubmitBookingWithCccd}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                <Text style={styles.btnFinalSubmitText}>
                  {isSubmitting ? 'Đang gửi hồ sơ...' : 'Gửi Hồ Sơ Chờ Phê Duyệt CCCD ➔'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Đăng Nhập Nếu Khách Chưa Đăng Nhập */}
      <AuthModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowCccdModal(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
  },
  scroll: {
    paddingBottom: 110,
  },
  imageContainer: {
    position: 'relative',
    height: 290,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  backBtn: {
    position: 'absolute',
    top: 44,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeOverlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
  },
  content: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  tagPaw: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  tagPawText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EC4899',
    textTransform: 'uppercase',
  },
  roomNumber: {
    fontSize: 13,
    color: '#9D174D',
    fontWeight: '800',
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
    color: '#831843',
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EC4899',
  },
  priceUnit: {
    fontSize: 11,
    color: '#64748B',
  },
  quickInfoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  quickInfoCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  quickInfoTitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  quickInfoValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 2,
  },
  sectionCardSub: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 14,
  },
  rentalTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rentalTypeBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  rentalTypeBtnActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#EC4899',
  },
  rentalTypeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginTop: 4,
    textAlign: 'center',
  },
  rentalTypeBtnTextActive: {
    color: '#831843',
    fontWeight: '800',
  },
  rentalTypeSubBadge: {
    fontSize: 10,
    color: '#EC4899',
    fontWeight: '700',
    marginTop: 2,
  },
  timeConfigBox: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#FCE7F3',
  },
  configSubRow: {
    marginBottom: 14,
  },
  configSubLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 8,
  },
  hoursScroll: {
    flexDirection: 'row',
  },
  hourPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  hourPillActive: {
    backgroundColor: '#EC4899',
    borderColor: '#DB2777',
  },
  hourPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  hourPillTextActive: {
    color: '#FFF',
  },
  stepperWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF5F8',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    marginBottom: 14,
  },
  stepperTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
  },
  stepperSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  btnStep: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  stepNum: {
    fontSize: 15,
    fontWeight: '800',
    color: '#831843',
    minWidth: 60,
    textAlign: 'center',
  },
  formulaCard: {
    backgroundColor: '#FDF2F8',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  formulaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  formulaLabel: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  formulaVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
  },
  formulaTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#FBCFE8',
    paddingTop: 8,
    marginTop: 4,
    marginBottom: 0,
    alignItems: 'center',
  },
  formulaTotalLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#831843',
  },
  formulaTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#EC4899',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    gap: 6,
  },
  amenityText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  descriptionText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 78,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#FCE7F3',
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  totalLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  bottomPrice: {
    fontSize: 19,
    fontWeight: '900',
    color: '#EC4899',
  },
  btnSubmitBooking: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  btnSubmitBookingText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#FCE7F3',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#831843',
  },
  modalSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  bookingBriefCard: {
    backgroundColor: '#FDF2F8',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  briefRoomName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
  },
  briefTime: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  briefAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#EC4899',
  },
  modalInputGroup: {
    marginBottom: 12,
  },
  modalInputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
  },
  modalTextInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#1E293B',
  },
  cccdGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  cccdBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 8,
    alignItems: 'center',
  },
  cccdBoxTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
  },
  cccdPreviewImg: {
    width: '100%',
    height: 90,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#E2E8F0',
  },
  btnChangeCccd: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EC4899',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnChangeCccdText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  policyNotice: {
    flexDirection: 'row',
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 12,
    gap: 8,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  policyNoticeText: {
    flex: 1,
    fontSize: 11,
    color: '#065F46',
    lineHeight: 16,
  },
  btnFinalSubmit: {
    backgroundColor: '#EC4899',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
    marginBottom: 20,
  },
  btnFinalSubmitText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },

  // Styles cho Bước 2: Đồ ăn & thức uống
  foodTotalBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  foodTotalBadgeText: {
    color: '#059669',
    fontSize: 12,
    fontWeight: '800',
  },
  foodListGrid: {
    gap: 10,
  },
  foodCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  foodCardItemActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#F472B6',
  },
  foodItemIcon: {
    fontSize: 26,
  },
  foodItemName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  foodItemDesc: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
  foodItemPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EC4899',
    marginTop: 3,
  },
  foodStepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  foodStepBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  foodStepBtnAdd: {
    backgroundColor: '#EC4899',
    borderColor: '#DB2777',
  },
  foodQtyNum: {
    fontSize: 14,
    fontWeight: '800',
    color: '#831843',
    minWidth: 16,
    textAlign: 'center',
  },

  // Styles cho Bước 3: Dịch vụ bổ sung
  serviceItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  serviceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceItemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  freeBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  freeBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#065F46',
  },
  serviceCostTag: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2563EB',
  },
  serviceItemDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 16,
  },
  serviceDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },

  // Styles cho Bước 4: Mã Voucher
  appliedVoucherBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  appliedVoucherBadgeText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '800',
  },
  voucherPillsScroll: {
    marginBottom: 12,
  },
  voucherPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  voucherPillActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#EC4899',
  },
  voucherPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  voucherInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  voucherInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '700',
  },
  btnApplyVoucher: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnApplyVoucherText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  appliedVoucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  appliedVoucherCode: {
    fontSize: 13,
    fontWeight: '900',
    color: '#065F46',
  },
  appliedVoucherTitle: {
    fontSize: 11,
    color: '#059669',
  },
  appliedVoucherAmountText: {
    fontSize: 11,
    color: '#047857',
    fontWeight: '700',
    marginTop: 2,
  },
  btnRemoveVoucher: {
    padding: 4,
  },

  // Bảng kê chi phí
  costBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  costBreakdownLabel: {
    fontSize: 12.5,
    color: '#475569',
    fontWeight: '600',
  },
  costBreakdownVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  costTotalDivider: {
    height: 1,
    backgroundColor: '#FBCFE8',
    marginVertical: 8,
  },
  finalTotalLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: '#831843',
  },
  originalSubTotalText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  finalTotalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EC4899',
  },
  originalPriceCrossed: {
    fontSize: 11,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
});
