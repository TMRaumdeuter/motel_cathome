import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export const DidiFooter: React.FC = () => {
  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const handleCall = () => {
    Linking.openURL('tel:0389936623').catch(() => {});
  };

  const handleZalo = () => {
    Linking.openURL('https://zalo.me/0389936623').catch(() => {});
  };

  return (
    <View style={styles.footerContainer}>
      {/* 1. Hàng Icons Mạng Xã Hội */}
      <View style={styles.socialHeader}>
        <Text style={styles.socialTitle}>KẾT NỐI VỚI CATHOME 🐾</Text>
        <View style={styles.socialIconsRow}>
          <TouchableOpacity
            style={[styles.socialBtn, { backgroundColor: '#000' }]}
            onPress={() => openLink('https://www.tiktok.com')}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-tiktok" size={16} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, { backgroundColor: '#1877F2' }]}
            onPress={() => openLink('https://www.facebook.com')}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-facebook" size={18} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, { backgroundColor: '#EC4899' }]}
            onPress={() => openLink('https://www.instagram.com')}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-instagram" size={18} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, { backgroundColor: '#DB2777' }]}
            onPress={() => openLink('https://www.didihomestay.com')}
            activeOpacity={0.8}
          >
            <Ionicons name="globe-outline" size={18} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.socialBtn, { backgroundColor: '#EA4335' }]}
            onPress={() => openLink('https://maps.google.com')}
            activeOpacity={0.8}
          >
            <Ionicons name="location-sharp" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Hai Thẻ QR Chuẩn: QR ZALO ADMIN & QR BANKING VIETCOMBANK */}
      <View style={styles.cardsWrapper}>
        {/* THẺ BÊN TRÁI: ZALO HOTLINE ADMIN ĐẶT PHÒNG */}
        <View style={styles.qrBlock}>
          <Text style={styles.brandTitle}>CatHome</Text>
          <Text style={styles.brandSlogan}>- Ngôi Nhà Mèo Ấm Cúng & Rạp Phim 200 Inch -</Text>
          <TouchableOpacity onPress={handleCall} style={styles.hotlineRow}>
            <Ionicons name="call" size={16} color="#EC4899" />
            <Text style={styles.hotlineText}>24/24: 0389 936 623</Text>
          </TouchableOpacity>
          <Text style={styles.qrPrompt}>( quét QR Zalo Admin nhận phòng & hỗ trợ )</Text>

          {/* Thẻ QR Zalo Admin */}
          <View style={styles.cardFrame}>
            <View style={styles.cardFrameHeader}>
              <View style={styles.logoBadge}>
                <Ionicons name="paw" size={12} color="#EC4899" />
                <Text style={styles.logoText}>Zalo Admin</Text>
              </View>
              <Text style={styles.cardFrameSub}>CatHome Quản Trị Viên 🐾</Text>
              <Text style={styles.cardFrameNote}>Zalo: 0389936623</Text>
            </View>

            {/* Ảnh mã QR Zalo Admin người dùng tải lên */}
            <Image
              source={require('../../assets/images/admin_zalo_qr.jpg')}
              style={styles.qrImage}
              resizeMode="contain"
            />

            <TouchableOpacity style={styles.btnOpenZalo} onPress={handleZalo}>
              <Ionicons name="chatbubbles" size={14} color="#FFF" />
              <Text style={styles.btnOpenZaloText}>Chat Zalo Admin 24/24</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* THẺ BÊN PHẢI: MÃ QR BANKING VIETCOMBANK NHẬN TIỀN */}
        <View style={styles.qrBlock}>
          <Text style={styles.groupTitle}>
            Quét mã QR nhận phòng & thanh toán{' '}
            <Text style={{ color: '#059669', fontWeight: '900' }}>VIETCOMBANK 24/7</Text> nhận ngay{' '}
            <Text style={{ color: '#EC4899', fontWeight: '900' }}>COMBO ĂN VẶT & QUÀ TẶNG CATHOME 🐾</Text>
          </Text>
          <Text style={styles.qrPrompt}>( quét QR chuyển khoản Napas 24/7 không phí )</Text>

          {/* Thẻ QR Banking Vietcombank */}
          <View style={[styles.cardFrame, { borderColor: '#10B981' }]}>
            <View style={styles.cardFrameHeader}>
              <View style={[styles.logoBadge, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="card" size={12} color="#059669" />
                <Text style={[styles.logoText, { color: '#059669' }]}>VCB</Text>
              </View>
              <Text style={styles.cardFrameSub}>Vietcombank PGD Hùng Vương</Text>
              <Text style={[styles.cardFrameNote, { color: '#059669', fontWeight: '800' }]}>
                STK: 1058542227
              </Text>
              <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '700' }}>
                NGUYEN DUC THIEN TRUONG
              </Text>
            </View>

            {/* Ảnh mã QR Vietcombank người dùng tải lên */}
            <Image
              source={require('../../assets/images/admin_vietcombank_qr.jpg')}
              style={styles.qrImage}
              resizeMode="contain"
            />

            <TouchableOpacity
              style={[styles.btnOpenZalo, { backgroundColor: '#059669' }]}
              onPress={() => Linking.openURL('https://vietcombank.com.vn')}
            >
              <Ionicons name="shield-checkmark" size={14} color="#FFF" />
              <Text style={styles.btnOpenZaloText}>VietQR Napas 24/7</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 3. Chân trang bản quyền, Liên hệ & Địa chỉ cơ sở */}
      <View style={styles.footerBottom}>
        <View style={styles.contactRowFooter}>
          <Text style={styles.contactInfoBadge}>
            📞 Hotline / Zalo: <Text style={{ fontWeight: '800', color: '#831843' }}>0389936623</Text>
          </Text>
          <Text style={styles.contactInfoBadge}>
            ✉️ Email: <Text style={{ fontWeight: '800', color: '#831843' }}>home36@gmail.com</Text>
          </Text>
        </View>

        <Text style={styles.footerBottomNote}>
          🐾 Không gian ấm cúng, buồng phòng sạch sẽ 100%, khử khuẩn và xông tinh dầu tự nhiên trước giờ check-in.
        </Text>
        <Text style={styles.addressText}>
          📍 Cơ sở 1: Số 10 Ngõ 18 Khương Hạ, Thanh Xuân, Hà Nội{'\n'}
          📍 Cơ sở 2: Số 12 Ngõ 234 Khâm Thiên, Đống Đa, Hà Nội{'\n'}
          📍 Cơ sở 3: 76 Nguyễn Thị Duệ, Sao Đỏ, Chí Linh, Hải Dương
        </Text>
        <Text style={styles.copyrightText}>
          © 2026 CatHome - Sweet & Cozy Cinema Homestay. Liên hệ: 0389936623 - home36@gmail.com
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footerContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#FCE7F3',
    paddingVertical: 28,
    paddingHorizontal: 16,
    marginTop: 24,
  },
  socialHeader: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#FDF2F8',
    marginBottom: 24,
    gap: 12,
  },
  socialTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
    letterSpacing: 0.5,
  },
  socialIconsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  socialBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cardsWrapper: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 24,
    marginBottom: 28,
  },
  qrBlock: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 380,
    width: '100%',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#EC4899',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  brandSlogan: {
    fontSize: 13,
    fontWeight: '700',
    color: '#BE185D',
    fontStyle: 'italic',
    marginTop: 2,
    textAlign: 'center',
  },
  hotlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  hotlineText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#DB2777',
    letterSpacing: 0.5,
  },
  qrPrompt: {
    fontSize: 11,
    color: '#9D174D',
    marginTop: 4,
    marginBottom: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  cardFrame: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F472B6',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  cardFrameHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDF2F8',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  logoText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#EC4899',
  },
  cardFrameSub: {
    fontSize: 13,
    fontWeight: '800',
    color: '#831843',
  },
  cardFrameNote: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  qrImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#FFF5F8',
    marginVertical: 8,
  },
  btnOpenZalo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EC4899',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 10,
    width: '100%',
    marginTop: 8,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  btnOpenZaloText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#831843',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 340,
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: '#FCE7F3',
    paddingTop: 20,
    alignItems: 'center',
    gap: 8,
  },
  contactRowFooter: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 16,
    marginBottom: 6,
    alignItems: 'center',
  },
  contactInfoBadge: {
    backgroundColor: '#FFF5F8',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    fontSize: 12,
    color: '#831843',
    fontWeight: '600',
  },
  footerBottomNote: {
    fontSize: 12,
    color: '#BE185D',
    fontWeight: '600',
    textAlign: 'center',
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  copyrightText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
});
