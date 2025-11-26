import { Platform } from "react-native";

// API Configuration
// For Android emulator: use 10.0.2.2 (maps to host machine's localhost)
// For Android physical device: use your computer's IP address (e.g., 192.168.1.100)
// For iOS simulator: use localhost
const getBaseUrl = (): string => {
  if (__DEV__) {
    if (Platform.OS === "android") {
      // Android emulator uses 10.0.2.2 to access host machine
      // For physical device, replace with your computer's IP: "http://192.168.1.XXX:3001/api"
      return "http://10.0.2.2:3001/api";
    } else {
      // iOS Simulator
      return "http://localhost:3001/api";
    }
  }
  // Production URL
  return "https://your-api-domain.com/api";
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT: 30000, // 30 seconds
};

// Helper function to get API base URL
export const getApiBaseUrl = (): string => {
  return API_CONFIG.BASE_URL;
};

export default API_CONFIG;
