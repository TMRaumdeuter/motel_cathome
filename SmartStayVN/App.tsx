import React, { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import { AppNavigator } from './src/navigation/AppNavigator';

// Hỗ trợ hộp thoại xác nhận Alert.alert có nút bấm (Hủy đơn, Trả phòng, Đăng xuất...) trên trình duyệt Web
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (title?: string, message?: string, buttons?: any[]) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (Array.isArray(buttons) && buttons.length >= 2) {
      const cancelBtn = buttons.find((b) => b?.style === 'cancel');
      const confirmBtn = buttons.find((b) => b?.style !== 'cancel') || buttons[buttons.length - 1];
      if (window.confirm(text)) confirmBtn?.onPress?.();
      else cancelBtn?.onPress?.();
    } else {
      window.alert(text);
      buttons?.[0]?.onPress?.();
    }
  };
}

export default function App() {
  useEffect(() => {
    // Yêu cầu cấp quyền thông báo hệ thống ngay khi vừa khởi chạy app
    const requestNotificationPermissionOnStartup = async () => {
      try {
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
              await Notification.requestPermission();
            }
          }
        } else {
          try {
            const Notifications = await import('expo-notifications');
            if (Notifications && typeof Notifications.getPermissionsAsync === 'function') {
              const { status: existingStatus } = await Notifications.getPermissionsAsync();
              if (existingStatus !== 'granted' && typeof Notifications.requestPermissionsAsync === 'function') {
                await Notifications.requestPermissionsAsync();
              }
            }
          } catch (notifErr) {
            // Expo Go trên Android không hỗ trợ push notifications từ SDK 53
            console.log('Thông báo không khả dụng trong Expo Go:', notifErr);
          }
        }
      } catch (err) {
        console.log('Notification permission request on startup:', err);
      }
    };

    requestNotificationPermissionOnStartup();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}
