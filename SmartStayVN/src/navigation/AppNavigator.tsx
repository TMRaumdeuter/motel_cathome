import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { COLORS } from '../constants/colors';
import { Ionicons } from '@expo/vector-icons';

// Screens
import { HomeScreen } from '../screens/customer/HomeScreen';
import { RoomDetailScreen } from '../screens/customer/RoomDetailScreen';
import { MyBookingsScreen } from '../screens/customer/MyBookingsScreen';
import { SelfCheckInScreen } from '../screens/customer/SelfCheckInScreen';
import { RoomGuideScreen } from '../screens/customer/RoomGuideScreen';

import { StaffRoomListScreen } from '../screens/staff/StaffRoomListScreen';
import { StaffGpsAttendanceScreen } from '../screens/staff/StaffGpsAttendanceScreen';
import { QrScannerScreen } from '../screens/staff/QrScannerScreen';

import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { AdminManageRoomsScreen } from '../screens/admin/AdminManageRoomsScreen';
import { AdminGuestManifestScreen } from '../screens/admin/AdminGuestManifestScreen';

import { ProfileScreen } from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tabs cho ứng dụng CatHome thống nhất 1 app duy nhất
// Giao diện mở đầu chung: Bất kỳ ai mở app cũng bắt đầu tại Trang chủ (HomeTab).
// Khi đăng nhập tài khoản Khách, Nhân viên hoặc Admin, hệ thống tự động bổ sung các tab nghiệp vụ tương ứng.
function MainTabNavigator() {
  const activeRole = useSelector((state: RootState) => state.auth.activeRole);
  const user = useSelector((state: RootState) => state.auth.currentUser);
  const bookings = useSelector((state: RootState) => state.bookings.bookings);
  const rooms = useSelector((state: RootState) => state.rooms.rooms);

  const cleaningCount = rooms.filter((r) => r.status === 'CLEANING').length;
  const activeBookingsCount = user
    ? (user.role === 'ADMIN'
        ? bookings
        : bookings.filter(
            (b) =>
              b.customerPhone === user.phone ||
              b.customerName === user.name ||
              (user.phone && b.customerPhone && b.customerPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
          )
      ).filter((b) => b.status === 'CONFIRMED' || b.status === 'CHECKED_IN').length
    : 0;

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#FFF' },
        headerTitleStyle: { fontWeight: '800', color: COLORS.text, fontSize: 17 },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: '#FFF',
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
        },
      }}
    >
      {/* 1. TAB MỞ ĐẦU CHUNG CHO MỌI NGƯỜI DÙNG: TRANG CHỦ CATHOME 🐾 */}
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Trang chủ',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw" size={size} color={color} />
          ),
        }}
      />

      {/* 2. CÁC TAB TIỆN ÍCH CHO KHÁCH HÀNG (Hoặc khách vãng lai) */}
      {activeRole === 'CUSTOMER' && (
        <>
          <Tab.Screen
            name="MyBookingsTab"
            component={MyBookingsScreen}
            options={{
              title: 'Đơn phòng',
              headerTitle: 'Đơn Đặt Phòng Của Bạn',
              tabBarBadge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="receipt-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="RoomGuideTab"
            component={RoomGuideScreen}
            options={{
              title: 'Cẩm nang & Zalo',
              headerTitle: 'Hướng Dẫn Phòng & Hỗ Trợ Zalo',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="help-buoy-outline" size={size} color={color} />
              ),
            }}
          />
        </>
      )}

      {/* 3. CÁC TAB NGHIỆP VỤ CHO NHÂN VIÊN BUỒNG PHÒNG / LỄ TÂN */}
      {activeRole === 'STAFF' && (
        <>
          <Tab.Screen
            name="StaffRoomsTab"
            component={StaffRoomListScreen}
            options={{
              title: 'Buồng phòng',
              headerTitle: 'Quản Lý Sơ Đồ Phòng',
              tabBarBadge: cleaningCount > 0 ? cleaningCount : undefined,
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="bed-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="StaffGpsAttendanceTab"
            component={StaffGpsAttendanceScreen}
            options={{
              title: 'Chấm công GPS',
              headerTitle: 'Chấm Công Vị Trí (Bán kính 100m)',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="navigate-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="StaffScannerTab"
            component={QrScannerScreen}
            options={{
              title: 'Quét QR',
              headerTitle: 'Quét QR Check-in Nhận Phòng',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="qr-code-outline" size={size} color={color} />
              ),
            }}
          />
        </>
      )}

      {/* 4. CÁC TAB QUẢN TRỊ VIÊN CHO CHỦ HOMESTAY (ADMIN MOBILE) */}
      {activeRole === 'ADMIN' && (
        <>
          <Tab.Screen
            name="AdminDashboardTab"
            component={AdminDashboardScreen}
            options={{
              title: 'Quản trị',
              headerTitle: 'Báo Cáo Quản Trị CatHome 🐾',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="stats-chart-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="StaffRoomsTab"
            component={StaffRoomListScreen}
            options={{
              title: 'Sơ đồ phòng',
              headerTitle: 'Sơ Đồ Phòng & Mã Khóa Số',
              tabBarBadge: cleaningCount > 0 ? cleaningCount : undefined,
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="bed-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="StaffScannerTab"
            component={QrScannerScreen}
            options={{
              title: 'Quét QR',
              headerTitle: 'Quét QR Check-in Nhận Phòng',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="qr-code-outline" size={size} color={color} />
              ),
            }}
          />
        </>
      )}

      {/* 5. TAB HỒ SƠ DÙNG CHUNG CHO TẤT CẢ VAI TRÒ */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Hồ sơ',
          headerTitle: 'Tài Khoản & Cài Đặt',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen
          name="RoomDetail"
          component={RoomDetailScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="SelfCheckIn"
          component={SelfCheckInScreen}
          options={{
            headerShown: true,
            title: 'Khai báo Self Check-in',
            headerBackTitle: 'Quay lại',
          }}
        />
        <Stack.Screen
          name="MyBookings"
          component={MyBookingsScreen}
          options={{
            headerShown: true,
            title: 'Đơn đặt phòng',
            headerBackTitle: 'Quay lại',
          }}
        />
        <Stack.Screen
          name="AdminManageRooms"
          component={AdminManageRoomsScreen}
          options={{
            headerShown: true,
            title: 'Quản Lý Sơ Đồ Phòng',
            headerBackTitle: 'Quay lại',
          }}
        />
        <Stack.Screen
          name="AdminGuestManifest"
          component={AdminGuestManifestScreen}
          options={{
            headerShown: true,
            title: 'Sổ Khai Báo Cư Trú CCCD',
            headerBackTitle: 'Quay lại',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

