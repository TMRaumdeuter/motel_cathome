import { Platform, NativeModules } from 'react-native';

// Tự động lấy IP mạng LAN thực tế từ Metro Bundler để điện thoại iOS/Android luôn gọi đúng Backend :3000
const scriptURL: string = NativeModules?.SourceCode?.scriptURL || '';
const metroHost = scriptURL.match(/https?:\/\/([^:/]+)/)?.[1];

export const LOCAL_DEV_IP =
  metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1'
    ? metroHost
    : '10.107.123.200';

export const API_BASE_URL = Platform.select({
  web:
    typeof window !== 'undefined' && window.location?.hostname
      ? `http://${window.location.hostname}:3000`
      : 'http://localhost:3000',
  default: `http://${LOCAL_DEV_IP}:3000`,
});
