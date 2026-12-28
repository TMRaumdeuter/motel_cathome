import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

interface Props {
  activeTab?: string;
  onSelectTab: (tab: string) => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export const DidiNavbar: React.FC<Props> = ({
  activeTab = 'home',
  onSelectTab,
  onOpenAuth,
  onOpenProfile,
}) => {
  const insets = useSafeAreaInsets();
  const user = useSelector((state: RootState) => state.auth.currentUser);
  const [showDropdown, setShowDropdown] = useState(false);

  // Tính toán khoảng cách an toàn cho tai thỏ / Dynamic Island / Status Bar
  const topPadding =
    Platform.OS === 'web'
      ? 14
      : Math.max(insets.top, Platform.OS === 'ios' ? 48 : (StatusBar.currentHeight || 0)) + 8;

  const handleMoreItem = (itemKey: string) => {
    setShowDropdown(false);
    onSelectTab(itemKey);
  };

  return (
    <View style={[styles.navContainer, { paddingTop: topPadding }]}>
      {/* 1. Logo & Brand: CatHome */}
      <TouchableOpacity
        style={styles.logoBlock}
        onPress={() => onSelectTab('home')}
        activeOpacity={0.8}
      >
        <View style={styles.logoIcon}>
          <Ionicons name="paw" size={20} color="#FFF" />
        </View>
        <View>
          <Text style={styles.logoTitle}>CatHome</Text>
          <Text style={styles.logoSub}>- Sweet & Cozy Cinema Homestay -</Text>
        </View>
      </TouchableOpacity>

      {/* 2. Menu Điều Hướng Chính */}
      <View style={styles.navLinks}>
        {/* Nút 1: Trang chủ */}
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'home' && styles.navItemActive]}
          onPress={() => onSelectTab('home')}
        >
          <Text style={[styles.navText, activeTab === 'home' && styles.navTextActive]}>
            Trang chủ
          </Text>
        </TouchableOpacity>

        {/* Nút 2: Hình phòng */}
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'rooms' && styles.navItemActive]}
          onPress={() => onSelectTab('rooms')}
        >
          <Text style={[styles.navText, activeTab === 'rooms' && styles.navTextActive]}>
            Hình phòng
          </Text>
        </TouchableOpacity>

        {/* Nút 3: Bảng giá & Khuyến mãi */}
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'pricing' && styles.navItemActive]}
          onPress={() => onSelectTab('pricing')}
        >
          <Text style={[styles.navText, activeTab === 'pricing' && styles.navTextActive]}>
            Bảng giá & Khuyến mãi
          </Text>
        </TouchableOpacity>

        {/* Nút 4: Đánh giá của khách hàng */}
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'reviews' && styles.navItemActive]}
          onPress={() => onSelectTab('reviews')}
        >
          <Text style={[styles.navText, activeTab === 'reviews' && styles.navTextActive]}>
            Đánh giá của khách hàng
          </Text>
        </TouchableOpacity>

        {/* Nút 5: Thêm (Dropdown menu) */}
        <View style={{ position: 'relative' }}>
          <TouchableOpacity
            style={[
              styles.navItem,
              ['movies', 'guide', 'contact'].includes(activeTab) && styles.navItemActive,
              styles.moreBtn,
            ]}
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Text
              style={[
                styles.navText,
                ['movies', 'guide', 'contact'].includes(activeTab) && styles.navTextActive,
              ]}
            >
              Thêm
            </Text>
            <Ionicons
              name={showDropdown ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={['movies', 'guide', 'contact'].includes(activeTab) ? '#EC4899' : '#9D4C6E'}
            />
          </TouchableOpacity>

          {/* Menu Dropdown Thêm */}
          {showDropdown && (
            <View style={styles.dropdownBox}>
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => handleMoreItem('movies')}
              >
                <View style={[styles.dropIconBox, { backgroundColor: '#FCE7F3' }]}>
                  <Ionicons name="videocam" size={16} color="#EC4899" />
                </View>
                <View>
                  <Text style={styles.dropdownItemText}>Gợi ý phim</Text>
                  <Text style={styles.dropdownItemSub}>Phim bom tấn Netflix màn chiếu 200"</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => handleMoreItem('guide')}
              >
                <View style={[styles.dropIconBox, { backgroundColor: '#FDF2F8' }]}>
                  <Ionicons name="book" size={16} color="#DB2777" />
                </View>
                <View>
                  <Text style={styles.dropdownItemText}>Hướng dẫn sử dụng</Text>
                  <Text style={styles.dropdownItemSub}>Máy chiếu, loa vòm, check-in 24/7</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dropdownItem, { borderBottomWidth: 0 }]}
                onPress={() => handleMoreItem('contact')}
              >
                <View style={[styles.dropIconBox, { backgroundColor: '#FCE7F3' }]}>
                  <Ionicons name="location" size={16} color="#BE185D" />
                </View>
                <View>
                  <Text style={styles.dropdownItemText}>Liên hệ & Tìm đường</Text>
                  <Text style={styles.dropdownItemSub}>Địa chỉ cơ sở, hotline 0389 936 623</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* 3. Nút Đăng nhập / Hồ sơ cá nhân */}
      <View style={styles.rightAction}>
        {user ? (
          <TouchableOpacity
            style={styles.userProfileBtn}
            onPress={onOpenProfile}
            activeOpacity={0.8}
          >
            <Image
              source={{
                uri:
                  user.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
              }}
              style={styles.avatarImg}
            />
            <View style={styles.userInfoCol}>
              <Text style={styles.userNameText} numberOfLines={1}>
                {user.name}
              </Text>
              <Text style={styles.userRoleTag}>Hồ sơ cá nhân ↗</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.btnAuth}
            onPress={onOpenAuth}
            activeOpacity={0.85}
          >
            <Ionicons name="paw" size={16} color="#FFF" />
            <Text style={styles.btnAuthText}>Đăng nhập</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#FCE7F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 50,
    elevation: 4,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  logoBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EC4899',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
  logoTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#EC4899',
    letterSpacing: -0.3,
  },
  logoSub: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9D4C6E',
    fontStyle: 'italic',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    display: Platform.OS === 'web' ? 'flex' : 'none',
  },
  navItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: '#FCE7F3',
    borderColor: '#F472B6',
  },
  navText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
  },
  navTextActive: {
    color: '#BE185D',
    fontWeight: '900',
  },
  moreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dropdownBox: {
    position: 'absolute',
    top: 44,
    left: 0,
    width: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 8,
    padding: 8,
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF5F8',
  },
  dropIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownItemText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
  },
  dropdownItemSub: {
    fontSize: 10,
    color: '#9D4C6E',
    marginTop: 1,
  },
  rightAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnAuth: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EC4899',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  btnAuthText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  userProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDF2F8',
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  avatarImg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#EC4899',
  },
  userInfoCol: {
    maxWidth: 130,
  },
  userNameText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#831843',
  },
  userRoleTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#EC4899',
  },
});
