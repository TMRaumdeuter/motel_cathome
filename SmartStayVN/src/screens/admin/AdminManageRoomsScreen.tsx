import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { addRoom, deleteRoom } from '../../redux/slices/roomSlice';
import { COLORS } from '../../constants/colors';
import { formatVND } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { CustomButton } from '../../components/CustomButton';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Room, RoomType } from '../../types';

export const AdminManageRoomsScreen: React.FC = () => {
  const dispatch = useDispatch();
  const rooms = useSelector((state: RootState) => state.rooms.rooms);

  const [modalVisible, setModalVisible] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<RoomType>('DELUXE');
  const [price, setPrice] = useState('600000');
  const [capacity, setCapacity] = useState('2');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleAddRoom = () => {
    if (!roomNumber.trim() || !name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số phòng và tên phòng.');
      return;
    }

    const newRoom: Room = {
      id: `room-${Date.now()}`,
      roomNumber: roomNumber.trim(),
      name: name.trim(),
      type: type,
      pricePerNight: parseInt(price) || 500000,
      capacity: parseInt(capacity) || 2,
      status: 'AVAILABLE',
      images: [
        imageUri ||
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      ],
      amenities: ['Wifi', 'Điều hòa', 'Nước nóng', 'Smart TV'],
      description: description.trim() || 'Phòng nghỉ đầy đủ tiện nghi tiêu chuẩn.',
      smartLockId: `LOCK-${roomNumber}`,
      currentPinCode: `${Math.floor(100000 + Math.random() * 900000)}`,
    };

    dispatch(addRoom(newRoom));
    setModalVisible(false);
    // Reset form
    setRoomNumber('');
    setName('');
    setDescription('');
    setImageUri(null);
    Alert.alert('Thành công', `Đã thêm phòng P.${newRoom.roomNumber} vào hệ thống!`);
  };

  const handleDelete = (id: string, num: string) => {
    Alert.alert('Xóa phòng', `Bạn có chắc muốn xóa phòng ${num}?`, [
      { text: 'Hủy' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => dispatch(deleteRoom(id)),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topActions}>
        <Text style={styles.countText}>{rooms.length} phòng trong hệ thống</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.addBtnText}>Thêm phòng mới</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={rooms}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.roomItem}>
            <Image source={{ uri: item.images[0] }} style={styles.thumb} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemNum}>P.{item.roomNumber}</Text>
                <StatusBadge status={item.status} type="room" />
              </View>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>
                {formatVND(item.pricePerNight)}/đêm • {item.capacity} người
              </Text>
            </View>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id, item.roomNumber)}
            >
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Modal Thêm phòng */}
      <Modal visible={modalVisible} animationType="slide">
        <ScrollView style={styles.modalScroll} contentContainerStyle={{ padding: 20 }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Thêm Phòng Khách Sạn Mới</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={26} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Chọn ảnh phòng */}
          <TouchableOpacity style={styles.photoUploadBox} onPress={handlePickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.uploadedImg} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="image-outline" size={40} color={COLORS.textMuted} />
                <Text style={styles.photoText}>Bấm để chọn ảnh phòng từ máy</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.field}>
            <Text style={styles.label}>Số phòng (Ví dụ: 105, 203)</Text>
            <TextInput
              style={styles.input}
              value={roomNumber}
              onChangeText={setRoomNumber}
              placeholder="105"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Tên phòng</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Phòng Deluxe View Hồ"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Hạng phòng</Text>
            <View style={styles.typeRow}>
              {(['STANDARD', 'DELUXE', 'SUITE', 'VILLA'] as RoomType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                  onPress={() => setType(t)}
                >
                  <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Giá mỗi đêm (VND)</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              placeholder="650000"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Sức chứa (Người)</Text>
            <TextInput
              style={styles.input}
              value={capacity}
              onChangeText={setCapacity}
              placeholder="2"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mô tả phòng</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Thông tin chi tiết về tiện ích, view, nội thất..."
              multiline
            />
          </View>

          <CustomButton
            title="Lưu Phòng Mới"
            variant="primary"
            onPress={handleAddRoom}
            style={{ marginTop: 12, marginBottom: 40 }}
          />
        </ScrollView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  countText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  list: {
    padding: 16,
  },
  roomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumb: {
    width: 70,
    height: 70,
    borderRadius: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  itemNum: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  itemPrice: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  deleteBtn: {
    padding: 10,
  },
  modalScroll: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  photoUploadBox: {
    height: 160,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    marginBottom: 16,
    overflow: 'hidden',
  },
  uploadedImg: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  typeTextActive: {
    color: '#FFF',
  },
});

