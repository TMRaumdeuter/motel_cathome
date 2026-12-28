import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Image,
  Linking,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { selectRoom, setRooms } from '../../redux/slices/roomSlice';
import { RoomCard } from '../../components/RoomCard';
import { DidiNavbar } from '../../components/DidiNavbar';
import { DidiFooter } from '../../components/DidiFooter';
import { AuthModal } from '../../components/AuthModal';
import { COLORS } from '../../constants/colors';
import { API_BASE_URL } from '../../constants/apiConfig';
import { Ionicons } from '@expo/vector-icons';
import { Room } from '../../types';

interface Props {
  navigation: any;
}

const CATEGORIES = [
  { id: 'ALL', label: 'Tất cả phòng', icon: 'apps-outline' },
  { id: 'IMAX', label: 'IMAX 200"', icon: 'film-outline' },
  { id: 'CINE', label: 'CINE Lãng Mạn', icon: 'heart-outline' },
  { id: 'PRO', label: 'PRO Cozy & Chill', icon: 'cafe-outline' },
  { id: 'SUITE', label: 'SUITE & VILLA', icon: 'diamond-outline' },
];

const DEFAULT_BANNERS = [
  {
    id: 'b1',
    title: 'Hạ Cánh Nơi Anh (Crash Landing on You)',
    category: 'MOVIE',
    tag: 'Phim Cặp Đôi',
    rating: '9.8/10',
    description: 'Chuyện tình lãng mạn kinh điển Hàn Quốc trên màn chiếu 200 inch cực nét.',
    image_url: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=600',
  },
  {
    id: 'b2',
    title: 'La La Land (Những Kẻ Khờ Mộng Mơ)',
    category: 'MUSIC',
    tag: 'Âm Nhạc Tuyệt Đỉnh',
    rating: '9.5/10',
    description: 'Âm nhạc du dương thăng hoa cùng hệ thống loa vòm điện ảnh tại CatHome.',
    image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600',
  },
  {
    id: 'b3',
    title: 'EA SPORTS FC 24 & FIFA Tranh Cúp',
    category: 'GAME',
    tag: 'PS5 Cực Đã',
    rating: '9.9/10',
    description: 'Chiến game bóng đá nảy lửa cùng tay cầm PS5 DualSense không độ trễ.',
    image_url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600',
  },
  {
    id: 'b4',
    title: 'Stranger Things (Cậu Bé Mất Tích)',
    category: 'MOVIE',
    tag: 'Hồi Hộp Gay Cấn',
    rating: '9.6/10',
    description: 'Hồi hộp từng giây với hiệu ứng âm thanh rùng rợn và màn hình siêu lớn cho nhóm bạn.',
    image_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600',
  },
  {
    id: 'b5',
    title: 'Chill Acoustic & Lofi Nhẹ Nhàng',
    category: 'MUSIC',
    tag: 'Thư Giãn Hẹn Hò',
    rating: '9.7/10',
    description: 'Giai điệu du dương thư thái với đèn hoàng hôn tạo nên không gian tuyệt đẹp.',
    image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600',
  },
  {
    id: 'b6',
    title: 'It Takes Two (Game Cặp Đôi)',
    category: 'GAME',
    tag: 'Gắn Kết Tình Yêu',
    rating: '10/10',
    description: 'Tựa game đạt giải Game of the Year, lý tưởng nhất cho các cặp đôi cùng phối hợp.',
    image_url: 'https://images.unsplash.com/photo-1612287233215-67319c50c057?w=600',
  },
];

const CUSTOMER_REVIEWS = [
  {
    id: 'r1',
    name: 'Ngọc Mai & Tuấn Anh',
    role: 'Cặp đôi lưu trú 4 tiếng',
    stars: 5,
    date: 'Hôm qua',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    comment:
      'Màn chiếu 200 inch quá khủng, xem phim Netflix nét căng như rạp CGV thu nhỏ vậy! Phòng thơm mùi tinh dầu quế rất thư giãn, 100% riêng tư không ai làm phiền.',
  },
  {
    id: 'r2',
    name: 'Minh Khoa',
    role: 'Sinh viên ĐH Thăng Long',
    stars: 5,
    date: '3 ngày trước',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200',
    comment:
      'Self check-in bằng mã số thông minh siêu tiện, mình đến lúc 1h sáng vẫn vào phòng êm ru không cần gọi lễ tân. Combo bắp rang bơ với coca rất ngon!',
  },
  {
    id: 'r3',
    name: 'Thanh Thảo & Huyền My',
    role: 'Nhóm bạn xem phim cuối tuần',
    stars: 5,
    date: '1 tuần trước',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200',
    comment:
      'Cơ sở 10 ngõ 18 Khương Hạ rất dễ tìm, ngõ rộng có chỗ gửi xe máy an toàn. Giá tính theo giờ quá mềm cho học sinh sinh viên. Chắc chắn sẽ quay lại nhiều lần!',
  },
];

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch();
  const rooms = useSelector((state: RootState) => state.rooms.rooms);
  const user = useSelector((state: RootState) => state.auth.currentUser);

  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [banners, setBanners] = useState<any[]>(DEFAULT_BANNERS);
  const [reviewsList, setReviewsList] = useState<any[]>(CUSTOMER_REVIEWS);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRole, setReviewRole] = useState('Khách lưu trú CatHome 🐾');

  // Tải danh sách Banner Phim / Nhạc / Game từ máy chủ Backend (:3000)
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/banners`)
      .then((res) => res.json())
      .then((resJson) => {
        if (resJson.success && Array.isArray(resJson.data) && resJson.data.length > 0) {
          setBanners(resJson.data);
        }
      })
      .catch(() => {});

    // Tải danh sách đánh giá từ máy chủ
    fetch(`${API_BASE_URL}/api/reviews`)
      .then((res) => res.json())
      .then((resJson) => {
        if (resJson.success && Array.isArray(resJson.data) && resJson.data.length > 0) {
          setReviewsList(resJson.data);
        }
      })
      .catch(() => {});

    // Tải danh sách phòng từ máy chủ để đồng bộ các phòng IMAX 200 mới
    fetch(`${API_BASE_URL}/api/rooms`)
      .then((res) => res.json())
      .then((resJson) => {
        if (resJson.success && Array.isArray(resJson.data) && resJson.data.length > 0) {
          const mappedRooms = resJson.data.map((r: any) => ({
            id: r.id,
            roomNumber: r.room_number || r.roomNumber,
            name: r.name,
            type: r.type,
            pricePerNight: r.price_per_night || r.pricePerNight,
            capacity: r.capacity,
            status: r.status,
            images: Array.isArray(r.images) ? r.images : JSON.parse(r.images || '[]'),
            amenities: Array.isArray(r.amenities) ? r.amenities : JSON.parse(r.amenities || '[]'),
            description: r.description,
            smartLockId: r.smart_lock_id || r.smartLockId,
            currentPinCode: r.current_pin_code || r.currentPinCode,
          }));
          dispatch(setRooms(mappedRooms));
        }
      })
      .catch(() => {});
  }, [dispatch]);

  const handleOpenReviewModal = () => {
    if (!user) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Vui lòng đăng nhập tài khoản để gửi bình luận, đánh giá trải nghiệm và tích điểm nhận voucher!',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Đăng nhập ngay', onPress: () => setShowAuthModal(true) },
        ]
      );
      return;
    }
    setShowReviewModal(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung đánh giá của bạn!');
      return;
    }

    const payload = {
      name: user?.name || 'Khách hàng thân thiết',
      role: reviewRole || 'Khách lưu trú CatHome 🐾',
      stars: reviewRating,
      comment: reviewComment.trim(),
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setReviewsList([data.data, ...reviewsList]);
      } else {
        setReviewsList([
          {
            id: `rev-${Date.now()}`,
            ...payload,
            date: 'Vừa xong',
          },
          ...reviewsList,
        ]);
      }
    } catch (e) {
      setReviewsList([
        {
          id: `rev-${Date.now()}`,
          ...payload,
          date: 'Vừa xong',
        },
        ...reviewsList,
      ]);
    }

    setShowReviewModal(false);
    setReviewComment('');
    Alert.alert('Thành công', 'Cảm ơn bạn đã gửi đánh giá trải nghiệm tại CatHome! Đánh giá đã được xuất bản công khai.');
  };

  const scrollViewRef = useRef<any>(null);
  const sectionPositions = useRef<{ [key: string]: number }>({});

  const handleLayoutSection = (key: string, y: number) => {
    sectionPositions.current[key] = y;
  };

  const scrollToSection = (key: string) => {
    setActiveTab(key);
    const targetY = sectionPositions.current[key];
    if (targetY !== undefined && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: Math.max(0, targetY - 20), animated: true });
    }
  };

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home') {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    } else if (tab === 'rooms') {
      scrollToSection('sec-rooms');
    } else if (tab === 'pricing') {
      scrollToSection('sec-pricing');
    } else if (tab === 'reviews') {
      scrollToSection('sec-reviews');
    } else if (tab === 'movies') {
      scrollToSection('sec-movies');
    } else if (tab === 'guide') {
      scrollToSection('sec-guide');
    } else if (tab === 'contact') {
      scrollToSection('sec-contact');
    }
  };

  const handleOpenCall = () => {
    Linking.openURL('tel:0389936623').catch(() => {
      Alert.alert('Hotline', 'Vui lòng liên hệ số: 0389 936 623');
    });
  };

  const handleOpenZalo = () => {
    Linking.openURL('https://zalo.me/0389936623').catch(() => {
      Alert.alert('Zalo Hotline', 'Vui lòng kết bạn Zalo số: 0389 936 623');
    });
  };

  // QUY TẮC MÃ VOUCHER: Khi chưa đăng nhập, ấn "Lấy Mã" sẽ tự động mở hộp thoại đăng nhập/đăng ký
  const handleCopyVoucher = (code: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    Alert.alert('Đã nhận mã ưu đãi', `Mã "${code}" đã được kích hoạt cho đơn đặt phòng tiếp theo của bạn!`);
  };

  // QUY TẮC HIỂN THỊ PHÒNG CỦA CATHOME:
  // - Khi CHƯA ĐĂNG NHẬP (!user): hiển thị toàn bộ phòng (không lọc trạng thái), và KHÔNG hiện huy hiệu trạng thái phòng (showStatus=false).
  // - Khi ĐÃ ĐĂNG NHẬP (!!user): hiển thị phòng kèm theo huy hiệu trạng thái (showStatus=true) để người dùng biết phòng nào trống/đang có khách.
  const filteredRooms = rooms.filter((r) => {
    const matchesCat =
      selectedCategory === 'ALL' ||
      r.type === selectedCategory ||
      (selectedCategory === 'IMAX' && (r.type === 'IMAX' || r.name.toUpperCase().includes('IMAX') || r.description?.includes('200'))) ||
      (selectedCategory === 'CINE' && (r.name.includes('Cine') || r.type === 'DELUXE')) ||
      (selectedCategory === 'PRO' && (r.name.includes('Pro') || r.type === 'STANDARD')) ||
      (selectedCategory === 'SUITE' && (r.type === 'SUITE' || r.type === 'VILLA'));

    const matchesQuery =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.roomNumber.includes(searchQuery) ||
      (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCat && matchesQuery;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* 1. Header Navigation Bar (Trang chủ | Hình phòng | Bảng giá & KM | Đánh giá | Thêm...) */}
      <DidiNavbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenProfile={() => navigation.navigate('ProfileTab')}
      />

      {/* 2. Toàn bộ nội dung trang chủ cuộn mượt mà */}
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ============================================================== */}
        {/* HERO SECTION: MÁY CHIẾU 200" - ÂM THANH VÒM - TỰ CHECK-IN 24/7 */}
        {/* ============================================================== */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroBadge}>
              <Ionicons name="film" size={13} color="#FFF" />
              <Text style={styles.heroBadgeText}>RẠP PHIM MINI 200 INCH</Text>
            </View>
            <View style={[styles.heroBadge, { backgroundColor: '#10B981' }]}>
              <Ionicons name="key" size={13} color="#FFF" />
              <Text style={styles.heroBadgeText}>TỰ CHECK-IN 24/7</Text>
            </View>
          </View>

          <Text style={styles.heroBrandName}>CatHome</Text>
          <Text style={styles.heroSlogan}>- Sweet & Cozy Cinema Homestay -</Text>

          <Text style={styles.heroHeadline}>
            Hệ Thống Homestay Xem Phim Riêng Tư Cho Cặp Đôi & Sinh Viên Hà Nội
          </Text>

          <Text style={styles.heroSubText}>
            Trang bị máy chiếu 200" Full HD/4K, loa vòm rạp chiếu phim sống động, tài khoản Netflix
            Premium bản quyền và tặng ngay Combo Ăn Vặt giòn rụm khi đặt phòng!
          </Text>

          {/* 4 Cam kết tiện ích */}
          <View style={styles.featuresGrid}>
            <View style={styles.featureItem}>
              <View style={[styles.featureIconBox, { backgroundColor: '#FEE2E2' }]}>
                <Ionicons name="videocam" size={20} color="#E11D48" />
              </View>
              <Text style={styles.featureTitle}>Màn Chiếu 200"</Text>
              <Text style={styles.featureDesc}>Cực nét, Netflix 4K</Text>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="volume-high" size={20} color="#2563EB" />
              </View>
              <Text style={styles.featureTitle}>Âm Thanh Vòm</Text>
              <Text style={styles.featureDesc}>Bass đập như rạp CGV</Text>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="lock-closed" size={20} color="#059669" />
              </View>
              <Text style={styles.featureTitle}>Không Chung Chủ</Text>
              <Text style={styles.featureDesc}>Mã khóa tự động 24/7</Text>
            </View>

            <View style={styles.featureItem}>
              <View style={[styles.featureIconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="fast-food" size={20} color="#D97706" />
              </View>
              <Text style={styles.featureTitle}>Combo Ăn Vặt</Text>
              <Text style={styles.featureDesc}>Tặng bắp rang & coca</Text>
            </View>
          </View>

          {/* Nút Call To Action */}
          <View style={styles.heroCtaRow}>
            <TouchableOpacity style={styles.ctaPrimaryBtn} onPress={handleOpenZalo} activeOpacity={0.85}>
              <Ionicons name="chatbubbles" size={18} color="#FFF" />
              <Text style={styles.ctaPrimaryText}>Đặt Phòng Qua Zalo 0389 936 623</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.ctaSecondaryBtn}
              onPress={() => scrollToSection('sec-pricing')}
              activeOpacity={0.85}
            >
              <Ionicons name="gift-outline" size={18} color="#E11D48" />
              <Text style={styles.ctaSecondaryText}>Xem Bảng Giá & Ưu Đãi</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 1: HÌNH PHÒNG & DANH SÁCH HẠNG PHÒNG */}
        {/* ============================================================== */}
        <View
          style={styles.sectionContainer}
          onLayout={(e) => handleLayoutSection('sec-rooms', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionBadge}>KHÔNG GIAN LÃNG MẠN & RIÊNG TƯ</Text>
              <Text style={styles.sectionMainTitle}>Hình Phòng & Hạng Phòng</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedCategory('ALL')}>
              <Text style={styles.sectionLinkText}>Xem tất cả ({rooms.length})</Text>
            </TouchableOpacity>
          </View>

          {/* Thanh tìm kiếm */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm theo tên phòng, cơ sở Khương Hạ, Khâm Thiên..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={COLORS.textMuted}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Bộ lọc Hạng phòng */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScrollView}>
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catFilterPill, isActive && styles.catFilterPillActive]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={16}
                    color={isActive ? '#FFF' : '#64748B'}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.catFilterText, isActive && styles.catFilterTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Mô tả nhận diện Homestay CatHome chuẩn ảnh khách gửi */}
          <View style={styles.roomIntroDescBox}>
            <Text style={styles.roomIntroDescText}>
              🎬 Màn chiếu 200 inch Full HD, Loa Công suất lớn – Không gian tiện nghi, sạch sẽ, kín đáo, Pro là một hạng phòng Homestay Thanh Xuân staycation Hà Nội Theo Ngày Giờ giá rẻ nhất.
            </Text>
          </View>

          {/* Danh sách phòng trực quan */}
          <View style={styles.roomsList}>
            {filteredRooms.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="bed-outline" size={48} color="#EC4899" />
                <Text style={styles.emptyText}>Hiện tại chưa có phòng phù hợp trong mục này.</Text>
                <TouchableOpacity
                  style={styles.btnResetFilter}
                  onPress={() => {
                    setSelectedCategory('ALL');
                    setSearchQuery('');
                  }}
                >
                  <Text style={styles.btnResetFilterText}>Xem Tất Cả Phòng</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredRooms.map((room) => (
                <View key={room.id} style={styles.roomCardWrapper}>
                  <RoomCard
                    room={room}
                    showStatus={!!user}
                    onPress={() => {
                      dispatch(selectRoom(room));
                      navigation.navigate('RoomDetail', { room });
                    }}
                    onViewPricing={() => scrollToSection('sec-pricing')}
                  />
                </View>
              ))
            )}
          </View>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 2: BẢNG GIÁ & CHƯƠNG TRÌNH KHUYẾN MÃI */}
        {/* ============================================================== */}
        <View
          style={[styles.sectionContainer, { backgroundColor: '#FFF' }]}
          onLayout={(e) => handleLayoutSection('sec-pricing', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionBadge, { color: '#059669' }]}>GIÁ HỌC SINH SINH VIÊN</Text>
              <Text style={styles.sectionMainTitle}>Bảng Giá & Khuyến Mãi</Text>
            </View>
          </View>

          {/* Khối Combo Ăn Vặt Tặng Kèm Siêu Hot */}
          <View style={styles.comboBanner}>
            <View style={styles.comboBannerLeft}>
              <View style={styles.comboTag}>
                <Ionicons name="gift" size={14} color="#FFF" />
                <Text style={styles.comboTagText}>TẶNG 100% MIỄN PHÍ</Text>
              </View>
              <Text style={styles.comboTitle}>COMBO ĂN VẶT XEM PHIM</Text>
              <Text style={styles.comboDesc}>
                Nhận ngay 01 gói bim bim khoai tây giòn rụm + 01 bắp rang bơ thơm lừng + 02 lon Coca mát lạnh
                khi đặt phòng từ 2 giờ trở lên!
              </Text>
              <TouchableOpacity style={styles.btnClaimCombo} onPress={handleOpenZalo}>
                <Text style={styles.btnClaimComboText}>Nhận Ngay Qua Zalo</Text>
                <Ionicons name="arrow-forward" size={14} color="#E11D48" />
              </TouchableOpacity>
            </View>
            <View style={styles.comboBannerRight}>
              <Ionicons name="pizza" size={70} color="#FBBF24" />
            </View>
          </View>

          {/* Bảng giá chi tiết các khung giờ */}
          <Text style={styles.subSectionTitle}>Bảng Giá Thuê Phòng Minh Bạch</Text>
          <View style={styles.priceTable}>
            <View style={styles.priceTableRowHeader}>
              <Text style={[styles.priceCell, styles.headerCell, { flex: 1.6 }]}>Khung Thời Gian</Text>
              <Text style={[styles.priceCell, styles.headerCell]}>Giờ Áp Dụng</Text>
              <Text style={[styles.priceCell, styles.headerCell]}>Giá Thuê</Text>
            </View>

            <View style={styles.priceTableRow}>
              <View style={{ flex: 1.6 }}>
                <Text style={styles.pricePeriodTitle}>Thuê Theo Giờ (Linh hoạt)</Text>
                <Text style={styles.pricePeriodSub}>Giờ đầu theo giá niêm yết, mỗi 1 giờ sau +30.000đ</Text>
              </View>
              <Text style={styles.priceCell}>Linh hoạt 24/24</Text>
              <Text style={[styles.priceCell, styles.priceHighlight]}>120k + 30k/h</Text>
            </View>

            <View style={[styles.priceTableRow, { backgroundColor: '#F8FAFC' }]}>
              <View style={{ flex: 1.6 }}>
                <Text style={styles.pricePeriodTitle}>Ca Sáng</Text>
                <Text style={styles.pricePeriodSub}>Xem trọn bộ phim dài tập</Text>
              </View>
              <Text style={styles.priceCell}>08:00 - 13:00</Text>
              <Text style={[styles.priceCell, styles.priceHighlight]}>220k - 260k</Text>
            </View>

            <View style={styles.priceTableRow}>
              <View style={{ flex: 1.6 }}>
                <Text style={styles.pricePeriodTitle}>Ca Chiều</Text>
                <Text style={styles.pricePeriodSub}>Tránh nắng, hẹn hò lãng mạn</Text>
              </View>
              <Text style={styles.priceCell}>13:30 - 18:30</Text>
              <Text style={[styles.priceCell, styles.priceHighlight]}>240k - 290k</Text>
            </View>

            <View style={[styles.priceTableRow, { backgroundColor: '#F8FAFC' }]}>
              <View style={{ flex: 1.6 }}>
                <Text style={styles.pricePeriodTitle}>Qua Đêm (Overnight)</Text>
                <Text style={styles.pricePeriodSub}>Ngủ êm ái, máy lạnh 2 chiều</Text>
              </View>
              <Text style={styles.priceCell}>21:00 - 12:00 hôm sau</Text>
              <Text style={[styles.priceCell, styles.priceHighlight]}>280k - 450k</Text>
            </View>

            <View style={styles.priceTableRow}>
              <View style={{ flex: 1.6 }}>
                <Text style={styles.pricePeriodTitle}>Cả Ngày (22 Tiếng)</Text>
                <Text style={styles.pricePeriodSub}>Trọn gói staycation hoàn hảo</Text>
              </View>
              <Text style={styles.priceCell}>14:00 - 12:00 hôm sau</Text>
              <Text style={[styles.priceCell, styles.priceHighlight]}>450k - 650k</Text>
            </View>
          </View>

          {/* Các Mã Voucher Ưu Đãi */}
          <Text style={[styles.subSectionTitle, { marginTop: 24 }]}>Mã Voucher Đang Áp Dụng</Text>
          <View style={styles.vouchersRow}>
            <View style={styles.voucherCard}>
              <View style={styles.voucherLeft}>
                <Text style={styles.voucherCode}>DIDICHOICHI</Text>
                <Text style={styles.voucherDiscount}>GIẢM 15% HÓA ĐƠN</Text>
                <Text style={styles.voucherCondition}>Áp dụng cho khách hàng mới</Text>
              </View>
              <TouchableOpacity
                style={styles.btnCopyVoucher}
                onPress={() => handleCopyVoucher('DIDICHOICHI')}
              >
                <Text style={styles.btnCopyVoucherText}>Lấy Mã</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.voucherCard}>
              <View style={styles.voucherLeft}>
                <Text style={styles.voucherCode}>HSSV</Text>
                <Text style={styles.voucherDiscount}>GIẢM 30.000Đ</Text>
                <Text style={styles.voucherCondition}>Dành riêng học sinh sinh viên</Text>
              </View>
              <TouchableOpacity
                style={styles.btnCopyVoucher}
                onPress={() => handleCopyVoucher('HSSV')}
              >
                <Text style={styles.btnCopyVoucherText}>Lấy Mã</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.voucherCard}>
              <View style={styles.voucherLeft}>
                <Text style={styles.voucherCode}>NIGHTCHILL</Text>
                <Text style={styles.voucherDiscount}>GIẢM 50.000Đ</Text>
                <Text style={styles.voucherCondition}>Đơn qua đêm T2 - T5</Text>
              </View>
              <TouchableOpacity
                style={styles.btnCopyVoucher}
                onPress={() => handleCopyVoucher('NIGHTCHILL')}
              >
                <Text style={styles.btnCopyVoucherText}>Lấy Mã</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 3: ĐÁNH GIÁ CỦA KHÁCH HÀNG (REVIEWS 5 SAO) */}
        {/* ============================================================== */}
        <View
          style={styles.sectionContainer}
          onLayout={(e) => handleLayoutSection('sec-reviews', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionBadge}>UY TÍN TẠO NIỀM TIN</Text>
              <Text style={styles.sectionMainTitle}>Đánh Giá Của Khách Hàng</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={15} color="#FBBF24" />
                <Text style={styles.ratingBadgeText}>4.9 / 5.0 ({reviewsList.length + 1250}+)</Text>
              </View>
              <TouchableOpacity
                style={styles.btnWriteReviewHeader}
                onPress={handleOpenReviewModal}
              >
                <Ionicons name="create-outline" size={15} color="#FFF" />
                <Text style={styles.btnWriteReviewHeaderText}>Viết Đánh Giá</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.reviewsList}>
            {reviewsList.map((rev) => (
              <View key={rev.id} style={styles.reviewCard}>
                <View style={styles.reviewUserHeader}>
                  <Image source={{ uri: rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200' }} style={styles.reviewAvatar} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.reviewUserName}>{rev.name}</Text>
                    <Text style={styles.reviewUserRole}>{rev.role || 'Khách lưu trú CatHome'}</Text>
                  </View>
                  <View style={styles.starsRow}>
                    {[...Array(rev.stars || 5)].map((_, i) => (
                      <Ionicons key={i} name="star" size={14} color="#F59E0B" />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewComment}>"{rev.comment}"</Text>
                <Text style={styles.reviewDate}>{rev.date || 'Gần đây'}</Text>
              </View>
            ))}
          </View>

          {/* Banner kêu gọi chia sẻ trải nghiệm */}
          <TouchableOpacity
            style={styles.reviewInviteBanner}
            onPress={handleOpenReviewModal}
          >
            <View style={styles.reviewInviteIcon}>
              <Ionicons name="chatbubbles" size={24} color="#EC4899" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.reviewInviteTitle}>Bạn Đã Từng Trải Nghiệm Tại CatHome?</Text>
              <Text style={styles.reviewInviteSub}>
                Chia sẻ đánh giá chân thực để nhận ngay 100 điểm tích lũy và voucher quà tặng!
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#EC4899" />
          </TouchableOpacity>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 4: GỢI Ý PHIM / NHẠC / GAME GIẢI TRÍ */}
        {/* ============================================================== */}
        <View
          style={[styles.sectionContainer, { backgroundColor: '#0F172A' }]}
          onLayout={(e) => handleLayoutSection('sec-movies', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionBadge, { color: '#E11D48', backgroundColor: 'rgba(225,29,72,0.15)' }]}>
                RẠP PHIM MINI - ÂM NHẠC - GAME PS5
              </Text>
              <Text style={[styles.sectionMainTitle, { color: '#FFF' }]}>Gợi Ý Phim / Nhạc / Game Cho Bạn</Text>
            </View>
          </View>

          <Text style={styles.movieSubDesc}>
            Tại CatHome, tài khoản Netflix Premium & Game PS5 bản quyền đã sẵn sàng. Bạn chỉ cần lăn chuột / vuốt sang ngang để khám phá các siêu phẩm!
          </Text>

          {/* Lăn chuột / vuốt ngang xem banner - Khách hàng lướt xem mượt mà, không có nút Đặt xem ngay */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bannersHorizontalList}
          >
            {banners.map((item) => (
              <View key={item.id} style={styles.bannerCardItem}>
                <Image
                  source={{ uri: item.image_url || item.cover || 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=600' }}
                  style={styles.bannerCoverImage}
                  resizeMode="cover"
                />
                <View style={styles.bannerCardBody}>
                  <View style={styles.bannerTagRow}>
                    <View
                      style={[
                        styles.bannerCategoryTag,
                        item.category === 'GAME'
                          ? { backgroundColor: '#8B5CF6' }
                          : item.category === 'MUSIC'
                          ? { backgroundColor: '#F59E0B' }
                          : { backgroundColor: '#E11D48' },
                      ]}
                    >
                      <Text style={styles.bannerCategoryTagText}>
                        {item.category === 'GAME' ? '🎮 GAME PS5' : item.category === 'MUSIC' ? '🎵 ÂM NHẠC' : '🎬 PHIM RẠP'}
                      </Text>
                    </View>
                    <View style={styles.bannerRatingPill}>
                      <Ionicons name="star" size={12} color="#FBBF24" />
                      <Text style={styles.bannerRatingText}>{item.rating || '9.8'}</Text>
                    </View>
                  </View>

                  <Text style={styles.bannerTitleText} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.bannerSubTagText} numberOfLines={1}>
                    {item.tag || 'Mới nhất'}
                  </Text>
                  <Text style={styles.bannerDescText} numberOfLines={2}>
                    {item.description || item.desc}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 5: HƯỚNG DẪN SỬ DỤNG PHÒNG 24/7 */}
        {/* ============================================================== */}
        <View
          style={styles.sectionContainer}
          onLayout={(e) => handleLayoutSection('sec-guide', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionBadge}>TIỆN LỢI & KHÔNG CHUNG CHỦ</Text>
              <Text style={styles.sectionMainTitle}>Hướng Dẫn Sử Dụng Phòng</Text>
            </View>
          </View>

          <View style={styles.guideStepsList}>
            <View style={styles.guideStepCard}>
              <View style={[styles.stepNumberBadge, { backgroundColor: '#E11D48' }]}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Tự Nhận Phòng Qua Mã Số Khóa Cửa</Text>
                <Text style={styles.stepDesc}>
                  Sau khi đặt phòng thành công qua App/Zalo, bạn sẽ nhận được mã PIN 6 số. Chạm tay vào bàn phím
                  khóa cửa điện tử, nhập mã số và kết thúc bằng phím # để mở cửa.
                </Text>
              </View>
            </View>

            <View style={styles.guideStepCard}>
              <View style={[styles.stepNumberBadge, { backgroundColor: '#2563EB' }]}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Bật Máy Chiếu 200" & Netflix</Text>
                <Text style={styles.stepDesc}>
                  Bấm nút Power đỏ trên điều khiển máy chiếu. Đèn xanh bật lên, giao diện Netflix và Youtube đã
                  sẵn sàng để bạn chọn phim yêu thích.
                </Text>
              </View>
            </View>

            <View style={styles.guideStepCard}>
              <View style={[styles.stepNumberBadge, { backgroundColor: '#059669' }]}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Kết Nối Bluetooth Với Loa Vòm</Text>
                <Text style={styles.stepDesc}>
                  Bật công tắc nguồn loa vòm bên cạnh giường. Mở Bluetooth trên điện thoại và chọn thiết bị
                  "Didi_Cinema_Sound" để phát nhạc chill hoặc âm thanh phim sống động.
                </Text>
              </View>
            </View>

            <View style={styles.guideStepCard}>
              <View style={[styles.stepNumberBadge, { backgroundColor: '#D97706' }]}>
                <Text style={styles.stepNumberText}>4</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Bình Nóng Lạnh & Điều Hòa 2 Chiều</Text>
                <Text style={styles.stepDesc}>
                  Bật aptomat bình nóng lạnh trước 10 phút. Điều hòa được trang bị 2 chiều mát lạnh vào mùa hè
                  và ấm áp vào mùa đông. Giữ vệ sinh chung và trả phòng đúng giờ.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ============================================================== */}
        {/* PHẦN 6: LIÊN HỆ & TÌM ĐƯỜNG */}
        {/* ============================================================== */}
        <View
          style={[styles.sectionContainer, { backgroundColor: '#F8FAFC' }]}
          onLayout={(e) => handleLayoutSection('sec-contact', e.nativeEvent.layout.y)}
        >
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionBadge}>HỆ THỐNG CƠ SỞ TRUNG TÂM</Text>
              <Text style={styles.sectionMainTitle}>Liên Hệ & Tìm Đường</Text>
            </View>
          </View>

          <View style={styles.locationsWrapper}>
            {/* Cơ sở 1: Khương Hạ, Thanh Xuân */}
            <View style={styles.locationCard}>
              <View style={styles.locationHeader}>
                <Ionicons name="location" size={22} color="#E11D48" />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.locationName}>Cơ Sở 1: Khương Hạ - Thanh Xuân</Text>
                  <Text style={styles.locationAddress}>Số 10, ngõ 18 Khương Hạ, Q. Thanh Xuân, Hà Nội</Text>
                </View>
              </View>
              <Text style={styles.locationNote}>
                📍 Gần Ngã Tư Sở, Royal City, ĐH Thủy Lợi, ĐH KHXH&NV. Ngõ rộng, có chỗ gửi xe máy an toàn
                trong nhà, camera an ninh 24/24.
              </Text>
              <TouchableOpacity
                style={styles.btnOpenMap}
                onPress={() => Linking.openURL('https://maps.google.com/?q=Số+10+ngõ+18+Khương+Hạ+Hà+Nội')}
              >
                <Ionicons name="navigate-outline" size={15} color="#2563EB" />
                <Text style={styles.btnOpenMapText}>Chỉ Đường Tới Cơ Sở 1</Text>
              </TouchableOpacity>
            </View>

            {/* Cơ sở 2: Khâm Thiên, Đống Đa */}
            <View style={styles.locationCard}>
              <View style={styles.locationHeader}>
                <Ionicons name="location" size={22} color="#2563EB" />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.locationName}>Cơ Sở 2: Khâm Thiên - Đống Đa</Text>
                  <Text style={styles.locationAddress}>Số 12, ngõ 234 Khâm Thiên, Q. Đống Đa, Hà Nội</Text>
                </View>
              </View>
              <Text style={styles.locationNote}>
                📍 Cách ga Hà Nội 500m, gần Ô Chợ Dừa, Xã Đàn. Vị trí trung tâm sầm uất, xung quanh đầy đủ quán
                ăn đêm và dịch vụ tiện ích.
              </Text>
              <TouchableOpacity
                style={styles.btnOpenMap}
                onPress={() => Linking.openURL('https://maps.google.com/?q=Số+12+ngõ+234+Khâm+Thiên+Hà+Nội')}
              >
                <Ionicons name="navigate-outline" size={15} color="#2563EB" />
                <Text style={styles.btnOpenMapText}>Chỉ Đường Tới Cơ Sở 2</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Hotline Trực 24/24 */}
          <View style={styles.hotlineBox}>
            <View style={styles.hotlineIcon}>
              <Ionicons name="call" size={24} color="#FFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.hotlineTitle}>Hotline Hỗ Trợ 24/24: home36@gmail.com</Text>
              <Text style={styles.hotlineNumber}>0389 936 623</Text>
            </View>
            <TouchableOpacity style={styles.btnCallNow} onPress={handleOpenCall}>
              <Text style={styles.btnCallNowText}>Gọi Ngay</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ============================================================== */}
        {/* FOOTER: CHUẨN ẢNH USER GỬI (2 THẺ ZALO QR MÀU CAM ĐỎ) */}
        {/* ============================================================== */}
        <DidiFooter />
      </ScrollView>

      {/* ============================================================== */}
      {/* MODAL VIẾT ĐÁNH GIÁ TRẢI NGHIỆM */}
      {/* ============================================================== */}
      <Modal
        visible={showReviewModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View style={styles.modalReviewOverlay}>
          <View style={styles.modalReviewBox}>
            <View style={styles.modalReviewHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={styles.modalReviewIcon}>
                  <Ionicons name="chatbubbles" size={20} color="#EC4899" />
                </View>
                <View>
                  <Text style={styles.modalReviewTitle}>Đánh Giá Trải Nghiệm 🐾</Text>
                  <Text style={styles.modalReviewSub}>CatHome Cinema Homestay</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowReviewModal(false)}>
                <Ionicons name="close-circle" size={26} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Chọn số sao */}
            <View style={styles.starSelectBox}>
              <Text style={styles.starSelectLabel}>Bạn cảm thấy thế nào về phòng & dịch vụ?</Text>
              <View style={styles.starSelectRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={styles.starBtn}
                    onPress={() => setReviewRating(s)}
                  >
                    <Ionicons
                      name={s <= reviewRating ? 'star' : 'star-outline'}
                      size={32}
                      color={s <= reviewRating ? '#F59E0B' : '#CBD5E1'}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.starFeedbackText}>
                {reviewRating === 5 && '🌟 Tuyệt vời! Rất hài lòng'}
                {reviewRating === 4 && '✨ Rất tốt! Đáng trải nghiệm'}
                {reviewRating === 3 && '👍 Khá ổn! Đúng mô tả'}
                {reviewRating === 2 && '⚡ Cần cải thiện thêm'}
                {reviewRating === 1 && '💔 Chưa hài lòng'}
              </Text>
            </View>

            {/* Nhãn trải nghiệm */}
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.modalFieldLabel}>Trải nghiệm của bạn:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', marginTop: 4 }}>
                {[
                  'Cặp đôi xem phim 🎬',
                  'Sinh viên tụ họp 🍿',
                  'Staycation qua đêm 🌙',
                  'Nghỉ ngơi theo giờ ⏱',
                  'Trải nghiệm máy chiếu 200" 📽',
                ].map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={[
                      styles.tagPill,
                      reviewRole === tag && styles.tagPillActive,
                    ]}
                    onPress={() => setReviewRole(tag)}
                  >
                    <Text
                      style={[
                        styles.tagPillText,
                        reviewRole === tag && styles.tagPillTextActive,
                      ]}
                    >
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Ô nhập bình luận */}
            <View style={{ marginBottom: 16 }}>
              <Text style={styles.modalFieldLabel}>Nhận xét chi tiết:</Text>
              <TextInput
                style={styles.reviewCommentInput}
                placeholder="Chia sẻ về máy chiếu 200 inch, âm thanh loa vòm, độ sạch sẽ, bắp nước hoặc khóa tự động..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={4}
                value={reviewComment}
                onChangeText={setReviewComment}
                textAlignVertical="top"
              />
            </View>

            {/* Nút gửi */}
            <TouchableOpacity style={styles.btnSubmitReview} onPress={handleSubmitReview}>
              <Ionicons name="paper-plane" size={18} color="#FFF" />
              <Text style={styles.btnSubmitReviewText}>Gửi Đánh Giá Ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ============================================================== */}
      {/* MODAL ĐĂNG NHẬP / ĐĂNG KÝ (CHUẨN ẢNH USER GỬI) */}
      {/* ============================================================== */}
      <AuthModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F8',
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Hero Section
  heroSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 36,
    paddingBottom: 40,
    borderBottomWidth: 1.5,
    borderBottomColor: '#FCE7F3',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EC4899',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  heroBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroBrandName: {
    fontSize: 36,
    fontWeight: '900',
    color: '#EC4899',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  heroSlogan: {
    fontSize: 16,
    fontWeight: '800',
    color: '#DB2777',
    fontStyle: 'italic',
    marginTop: 2,
    marginBottom: 12,
  },
  heroHeadline: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: 28,
    maxWidth: 680,
    marginBottom: 12,
  },
  heroSubText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 640,
    marginBottom: 28,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    maxWidth: 720,
    width: '100%',
    marginBottom: 28,
  },
  featureItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    width: Platform.OS === 'web' ? '22%' : '46%',
    minWidth: 140,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 11,
    color: '#9D4C6E',
    marginTop: 2,
    textAlign: 'center',
  },
  heroCtaRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
    width: '100%',
    maxWidth: 540,
    justifyContent: 'center',
  },
  ctaPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EC4899',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 24,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaPrimaryText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  ctaSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EC4899',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 24,
  },
  ctaSecondaryText: {
    color: '#EC4899',
    fontSize: 14,
    fontWeight: '800',
  },

  // Sections Common
  sectionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 32,
    borderBottomWidth: 1.5,
    borderBottomColor: '#FCE7F3',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EC4899',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sectionMainTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#831843',
  },
  sectionLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EC4899',
  },

  // Section 1: Rooms
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    marginBottom: 16,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#1F2937',
  },
  catScrollView: {
    marginBottom: 20,
  },
  catFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    marginRight: 8,
  },
  catFilterPillActive: {
    backgroundColor: '#EC4899',
    borderColor: '#EC4899',
  },
  catFilterText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
  },
  catFilterTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  roomIntroDescBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#EC4899',
    marginBottom: 20,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  roomIntroDescText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    fontWeight: '500',
  },
  roomsList: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  roomCardWrapper: {
    width: Platform.OS === 'web' ? '48.8%' : '100%',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
  },
  emptyText: {
    fontSize: 15,
    color: '#9D4C6E',
    marginTop: 12,
  },
  btnResetFilter: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#EC4899',
    borderRadius: 12,
  },
  btnResetFilterText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },

  // Section 2: Pricing & Promotions
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 12,
  },
  comboBanner: {
    backgroundColor: '#FDF2F8',
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  comboBannerLeft: {
    flex: 1,
    paddingRight: 16,
  },
  comboTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EC4899',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  comboTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
  },
  comboTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#831843',
    marginBottom: 6,
  },
  comboDesc: {
    fontSize: 13,
    color: '#500724',
    lineHeight: 19,
    marginBottom: 14,
  },
  btnClaimCombo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EC4899',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  btnClaimComboText: {
    color: '#EC4899',
    fontSize: 13,
    fontWeight: '800',
  },
  comboBannerRight: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 8,
  },
  priceTable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    overflow: 'hidden',
    marginBottom: 20,
  },
  priceTableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#FDF2F8',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: '#FCE7F3',
  },
  priceTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF5F8',
  },
  priceCell: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
  },
  headerCell: {
    fontWeight: '800',
    color: '#831843',
  },
  pricePeriodTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
  },
  pricePeriodSub: {
    fontSize: 11,
    color: '#9D4C6E',
    marginTop: 2,
  },
  priceHighlight: {
    fontWeight: '900',
    color: '#EC4899',
    fontSize: 14,
  },
  vouchersRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
  },
  voucherCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FBCFE8',
    borderStyle: 'dashed',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voucherLeft: {
    flex: 1,
  },
  voucherCode: {
    fontSize: 14,
    fontWeight: '900',
    color: '#EC4899',
    letterSpacing: 0.5,
  },
  voucherDiscount: {
    fontSize: 12,
    fontWeight: '800',
    color: '#BE185D',
    marginTop: 2,
  },
  voucherCondition: {
    fontSize: 11,
    color: '#9D4C6E',
    marginTop: 2,
  },
  btnCopyVoucher: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  btnCopyVoucherText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },

  // Section 3: Reviews
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  ratingBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#BE185D',
  },
  reviewsList: {
    gap: 14,
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  reviewUserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FCE7F3',
    borderWidth: 1.5,
    borderColor: '#EC4899',
  },
  reviewUserName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#831843',
  },
  reviewUserRole: {
    fontSize: 11,
    color: '#9D4C6E',
    marginTop: 1,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewComment: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  reviewDate: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 8,
  },
  btnWriteReviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EC4899',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  btnWriteReviewHeaderText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  reviewInviteBanner: {
    marginTop: 14,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewInviteIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewInviteTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
  },
  reviewInviteSub: {
    fontSize: 11,
    color: '#9D4C6E',
    marginTop: 2,
  },

  // Modal Đánh Giá Trải Nghiệm
  modalReviewOverlay: {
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
  modalReviewBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 480,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  modalReviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalReviewIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalReviewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
  },
  modalReviewSub: {
    fontSize: 11,
    color: '#9D4C6E',
  },
  starSelectBox: {
    alignItems: 'center',
    backgroundColor: '#FFF5F8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  starSelectLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 8,
  },
  starSelectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  starBtn: {
    padding: 4,
  },
  starFeedbackText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#BE185D',
    marginTop: 6,
  },
  modalFieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#831843',
    marginBottom: 4,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  tagPillActive: {
    backgroundColor: '#FDF2F8',
    borderColor: '#EC4899',
  },
  tagPillText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  tagPillTextActive: {
    color: '#BE185D',
    fontWeight: '800',
  },
  reviewCommentInput: {
    backgroundColor: '#FFF5F8',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#0F172A',
    minHeight: 80,
  },
  btnSubmitReview: {
    backgroundColor: '#EC4899',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSubmitReviewText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },

  // Section 4: Banners Phim / Nhạc / Game
  movieSubDesc: {
    fontSize: 13,
    color: '#CBD5E1',
    lineHeight: 20,
    marginBottom: 16,
  },
  bannersHorizontalList: {
    paddingVertical: 8,
    paddingRight: 16,
  },
  bannerCardItem: {
    width: 260,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#F472B6',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  bannerCoverImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#0F172A',
  },
  bannerCardBody: {
    padding: 14,
  },
  bannerTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bannerCategoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  bannerCategoryTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bannerRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bannerRatingText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '800',
  },
  bannerTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  bannerSubTagText: {
    fontSize: 11,
    color: '#F472B6',
    fontWeight: '600',
    marginBottom: 6,
  },
  bannerDescText: {
    fontSize: 11.5,
    color: '#94A3B8',
    lineHeight: 17,
  },

  // Section 5: Guide
  guideStepsList: {
    gap: 14,
  },
  guideStepCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  stepNumberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#831843',
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
  },

  // Section 6: Contact & Maps
  locationsWrapper: {
    gap: 16,
    marginBottom: 20,
  },
  locationCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#831843',
  },
  locationAddress: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  locationNote: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 12,
  },
  btnOpenMap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDF2F8',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  btnOpenMapText: {
    color: '#BE185D',
    fontSize: 12,
    fontWeight: '800',
  },
  hotlineBox: {
    backgroundColor: '#EC4899',
    padding: 18,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  hotlineIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotlineTitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
  },
  hotlineNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  btnCallNow: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  btnCallNowText: {
    color: '#EC4899',
    fontSize: 13,
    fontWeight: '900',
  },
});
