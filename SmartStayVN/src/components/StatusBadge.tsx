import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RoomStatus, BookingStatus } from '../types';
import { getRoomStatusInfo, getBookingStatusInfo } from '../utils/formatters';

interface Props {
  status: RoomStatus | BookingStatus;
  type?: 'room' | 'booking';
}

export const StatusBadge: React.FC<Props> = ({ status, type = 'room' }) => {
  const info =
    type === 'room'
      ? getRoomStatusInfo(status as RoomStatus)
      : getBookingStatusInfo(status as BookingStatus);

  return (
    <View style={[styles.badge, { backgroundColor: info.bg }]}>
      <View style={[styles.dot, { backgroundColor: info.color }]} />
      <Text style={[styles.text, { color: info.color }]}>{info.text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});

