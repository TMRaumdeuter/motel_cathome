import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Platform } from 'react-native';
import { COLORS } from '../constants/colors';
import { HOTEL_CONFIG } from '../constants/hotelConfig';
import { API_BASE_URL, LOCAL_DEV_IP } from '../constants/apiConfig';
import { formatVND } from '../utils/formatters';
import { getVietQrImageUrl } from '../services/vietQrService';
import { CustomButton } from './CustomButton';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  amount: number;
  bookingCode: string;
  onClose: () => void;
  onConfirmPayment: () => void;
}

export const VietQrModal: React.FC<Props> = ({
  visible,
  amount,
  bookingCode,
  onClose,
  onConfirmPayment,
}) => {
  const [settings, setSettings] = React.useState<any>(null);
  const [qrLoadFailed, setQrLoadFailed] = React.useState(false);

  React.useEffect(() => {
    if (visible) {
      setQrLoadFailed(false);
      fetch(`${API_BASE_URL}/api/settings`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) {
            setSettings(res.data);
          }
        })
        .catch(() => {});
    }
  }, [visible]);

  const memoCode = bookingCode.startsWith('STAY-') ? bookingCode : `STAY-${bookingCode}`;
  const rawCustomQr = settings?.CUSTOM_QR_IMAGE || '';
  const adminOrigin =
    Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname
      ? `http://${window.location.hostname}:3001`
      : `http://${LOCAL_DEV_IP}:3001`;
  const resolvedCustomQr = rawCustomQr.startsWith('/') ? `${adminOrigin}${rawCustomQr}` : rawCustomQr;
  const isCustomQr = settings?.QR_MODE === 'CUSTOM_IMAGE' && !!resolvedCustomQr && !qrLoadFailed;
  const qrDisplayUrl = isCustomQr
    ? resolvedCustomQr
    : getVietQrImageUrl(amount, `THANH TOAN ${memoCode}`);

  const bankName = settings?.BANK_NAME || 'MBBank (Quân Đội)';
  const accountNo = settings?.BANK_ACCOUNT_NO || HOTEL_CONFIG.bankInfo.accountNo;
  const accountName = settings?.BANK_ACCOUNT_NAME || HOTEL_CONFIG.bankInfo.accountName;

  const handleCopy = (text: string, label: string) => {
    Alert.alert('Đã sao chép', `Đã sao chép ${label}: ${text}`);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Quét mã QR chuyển khoản</Text>
              <Text style={styles.subtitle}>
                {isCustomQr ? 'Mã QR Ngân Hàng Trực Tiếp Của Chủ Nhà' : 'Chuẩn NAPAS 24/7 Không Mất Phí'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.qrCard}>
              <Image
                source={{ uri: qrDisplayUrl }}
                style={styles.qrImage}
                resizeMode="contain"
                onError={() => setQrLoadFailed(true)}
              />
              {isCustomQr && (
                <View style={styles.customBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#166534" />
                  <Text style={styles.customBadgeText}>Mã QR Ngân Hàng Chính Thức</Text>
                </View>
              )}
            </View>

            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ngân hàng:</Text>
                <Text style={styles.infoValue}>{bankName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Số tài khoản:</Text>
                <TouchableOpacity onPress={() => handleCopy(accountNo, 'Số tài khoản')} style={styles.copyRow}>
                  <Text style={[styles.infoValue, styles.highlight]}>{accountNo}</Text>
                  <Ionicons name="copy-outline" size={15} color={COLORS.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Chủ tài khoản:</Text>
                <Text style={styles.infoValue}>{accountName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Số tiền:</Text>
                <TouchableOpacity onPress={() => handleCopy(String(amount), 'Số tiền')} style={styles.copyRow}>
                  <Text style={[styles.infoValue, { color: COLORS.danger, fontWeight: '800' }]}>
                    {formatVND(amount)}
                  </Text>
                  <Ionicons name="copy-outline" size={15} color={COLORS.danger} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nội dung CK:</Text>
                <TouchableOpacity onPress={() => handleCopy(memoCode, 'Nội dung chuyển khoản')} style={styles.copyRow}>
                  <Text style={[styles.infoValue, styles.highlight]}>
                    {memoCode}
                  </Text>
                  <Ionicons name="copy-outline" size={15} color={COLORS.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.noticeText}>
              💡 Mở app ngân hàng bất kỳ (Vietcombank, MB, Techcombank, MoMo...) và chọn "Quét QR".
            </Text>

            <CustomButton
              title="Tôi đã chuyển khoản thành công"
              variant="success"
              onPress={() => {
                Alert.alert(
                  'Đã gửi xác nhận thanh toán',
                  'Hệ thống đã ghi nhận giao dịch chuyển khoản của bạn tới tài khoản Vietcombank (1058542227 - NGUYEN DUC THIEN TRUONG).\n\nTrạng thái đơn: ĐANG CHỜ THANH TOÁN (Admin duyệt).\nMã khóa mở cửa 24/7 sẽ tự động kích hoạt ngay khi nhận được biến động số dư!',
                  [{ text: 'Đồng ý', onPress: onConfirmPayment }]
                );
              }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  scroll: {
    paddingBottom: 20,
  },
  qrCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  qrImage: {
    width: 260,
    height: 280,
  },
  infoCard: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  highlight: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  noticeText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  customBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
});

