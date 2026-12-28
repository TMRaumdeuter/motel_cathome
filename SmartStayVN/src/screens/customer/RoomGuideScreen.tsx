import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { HOTEL_CONFIG } from '../../constants/hotelConfig';
import { openZalo, callHotline } from '../../services/zaloService';
import { CustomButton } from '../../components/CustomButton';
import { Ionicons } from '@expo/vector-icons';

interface GuideItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  category: string;
  content: string;
}

const GUIDES: GuideItem[] = [
  {
    id: 'lock',
    title: 'Cách bấm mã mở khóa thông minh (Smart Lock)',
    icon: 'key',
    category: 'VÀO PHÒNG',
    content:
      'Chạm tay vào mặt kính cảm ứng để bàn phím sáng lên. Nhập mã số PIN (6 chữ số) đã được cấp sau khi check-in, sau đó bấm phím #. Cửa kêu bíp và chốt xoay mở trong 5 giây.',
  },
  {
    id: 'projector',
    title: 'Bật máy chiếu phim Full HD & Tài khoản Netflix',
    icon: 'videocam',
    category: 'GIẢI TRÍ',
    content:
      'Cắm nguồn và bấm nút nguồn màu đỏ trên điều khiển máy chiếu. Chọn ứng dụng Netflix đã đăng nhập sẵn tài khoản VIP SmartStay. Nếu mất tiếng, kiểm tra bluetooth đã kết nối với Loa ngoài chưa.',
  },
  {
    id: 'hotwater',
    title: 'Bật bình nóng lạnh & Điều hòa',
    icon: 'flame',
    category: 'TIỆN NGHI',
    content:
      'Bật công tắc atomat bình nóng lạnh trước khi tắm 10 - 15 phút. Khi đủ nhiệt độ đèn đỏ sẽ tắt. Với điều hòa, vui lòng để nhiệt độ từ 24 - 26 độ C để giữ gìn sức khỏe và tiết kiệm năng lượng.',
  },
  {
    id: 'rules',
    title: 'Quy định giữ gìn trật tự sau 23h00',
    icon: 'volume-mute',
    category: 'NỘI QUY',
    content:
      'Sau 23h00, vui lòng vặn nhỏ âm lượng loa/máy chiếu, đóng cổng ngõ toà nhà và không gây ồn ào ảnh hưởng tới các phòng lân cận và khu dân cư.',
  },
];

export const RoomGuideScreen: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>('lock');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Box Zalo Hotline */}
      <View style={styles.zaloBox}>
        <View style={styles.zaloHeader}>
          <View style={styles.zaloBadge}>
            <Text style={styles.zaloBadgeText}>HỖ TRỢ 24/7</Text>
          </View>
          <Text style={styles.zaloTitle}>Cần trợ giúp trong quá trình lưu trú?</Text>
          <Text style={styles.zaloSubtitle}>
            Nếu gặp khó khăn khi mở cửa, sử dụng thiết bị hoặc cần hỗ trợ khẩn cấp, bạn có thể kết nối ngay với quản lý qua Zalo.
          </Text>
        </View>

        <View style={styles.zaloActions}>
          <TouchableOpacity
            style={styles.zaloChatBtn}
            onPress={() => openZalo(HOTEL_CONFIG.phone)}
          >
            <Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />
            <Text style={styles.zaloChatBtnText}>Chat Zalo Trực Tiếp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.phoneBtn}
            onPress={() => callHotline(HOTEL_CONFIG.phone)}
          >
            <Ionicons name="call" size={20} color={COLORS.primary} />
            <Text style={styles.phoneBtnText}>Gọi Hotline</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionHeading}>Cẩm nang & Hướng dẫn sử dụng phòng</Text>

      {/* Accordion Guide List */}
      {GUIDES.map((item) => {
        const isExpanded = expandedId === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            style={styles.guideCard}
            onPress={() => setExpandedId(isExpanded ? null : item.id)}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name={item.icon} size={20} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.categoryTag}>{item.category}</Text>
                <Text style={styles.guideTitle}>{item.title}</Text>
              </View>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={COLORS.textMuted}
              />
            </View>

            {isExpanded && (
              <View style={styles.cardContent}>
                <View style={styles.divider} />
                <Text style={styles.guideBody}>{item.content}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}

      {/* Thông tin hỗ trợ ca đêm */}
      <View style={styles.nightNotice}>
        <Ionicons name="moon" size={24} color="#D97706" />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.nightHeading}>Lưu ý ca đêm (Sau 23h59)</Text>
          <Text style={styles.nightBody}>
            Hotline ưu tiên tiếp nhận các sự cố cấp bách về khóa cửa và điện nước. Mọi hướng dẫn sử dụng thiết bị khác quý khách vui lòng xem qua các mục hướng dẫn ở trên.
          </Text>
        </View>
      </View>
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
  zaloBox: {
    backgroundColor: '#0068FF', // Màu Zalo chuẩn
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#0068FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  zaloHeader: {
    marginBottom: 16,
  },
  zaloBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  zaloBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  zaloTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFF',
  },
  zaloSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    lineHeight: 18,
  },
  zaloActions: {
    flexDirection: 'row',
    gap: 10,
  },
  zaloChatBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  zaloChatBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  phoneBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  phoneBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  guideCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
  },
  guideTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  cardContent: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 10,
  },
  guideBody: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  nightNotice: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginTop: 10,
    alignItems: 'center',
  },
  nightHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  nightBody: {
    fontSize: 11,
    color: '#B45309',
    marginTop: 2,
    lineHeight: 16,
  },
});

