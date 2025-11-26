import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../types";
import { getApiBaseUrl } from "../config/api";

const API_BASE_URL = getApiBaseUrl();
const AUTH_KEY = "auth_token";
const USER_KEY = "user_data";

export interface AuthResult {
  success: boolean;
  message?: string;
  user?: User;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export class AuthService {
  // Get token from storage
  private static async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(AUTH_KEY);
    } catch (error) {
      console.error("Get token error:", error);
      return null;
    }
  }

  // Set token to storage
  private static async setToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(AUTH_KEY, token);
    } catch (error) {
      console.error("Set token error:", error);
    }
  }

  // Remove token from storage
  private static async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(AUTH_KEY);
    } catch (error) {
      console.error("Remove token error:", error);
    }
  }

  // Helper to make API calls
  private static async apiCall(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("API call error:", error);
      throw error;
    }
  }

  // Đăng ký tài khoản mới
  static async register(data: RegisterData): Promise<AuthResult> {
    try {
      const response = await this.apiCall("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (response.success && response.data.token) {
        // Save token
        await this.setToken(response.data.token);
        // Save user data
        await AsyncStorage.setItem(
          USER_KEY,
          JSON.stringify(response.data.user)
        );

        return {
          success: true,
          message: response.message || "Đăng ký thành công",
          user: response.data.user,
        };
      }

      return {
        success: false,
        message: response.message || "Đăng ký thất bại",
      };
    } catch (error: any) {
      console.error("Register error:", error);
      return {
        success: false,
        message: error.message || "Có lỗi xảy ra khi đăng ký",
      };
    }
  }

  // Đăng nhập
  static async login(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await this.apiCall("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (response.success && response.data.token) {
        // Save token
        await this.setToken(response.data.token);
        // Save user data
        await AsyncStorage.setItem(
          USER_KEY,
          JSON.stringify(response.data.user)
        );

        return {
          success: true,
          message: response.message || "Đăng nhập thành công",
          user: response.data.user,
        };
      }

      return {
        success: false,
        message: response.message || "Đăng nhập thất bại",
      };
    } catch (error: any) {
      console.error("Login error:", error);
      return {
        success: false,
        message: error.message || "Có lỗi xảy ra khi đăng nhập",
      };
    }
  }

  // Đăng xuất
  static async logout(): Promise<void> {
    try {
      await this.removeToken();
      await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  // Kiểm tra trạng thái đăng nhập
  static async checkAuthState(): Promise<{
    isAuthenticated: boolean;
    user: User | null;
  }> {
    try {
      const userData = await AsyncStorage.getItem(USER_KEY);
      const token = await this.getToken();

      if (userData && token) {
        const user = JSON.parse(userData);
        return { isAuthenticated: true, user };
      }

      return { isAuthenticated: false, user: null };
    } catch (error) {
      console.error("Check auth state error:", error);
      return { isAuthenticated: false, user: null };
    }
  }

  // Cập nhật thông tin user
  static async updateUser(updatedUser: User): Promise<AuthResult> {
    try {
      const token = await this.getToken();
      if (!token) {
        return {
          success: false,
          message: "Không có token xác thực",
        };
      }

      const response = await this.apiCall("/auth/me", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: updatedUser.name,
          phone: updatedUser.phone,
        }),
      });

      if (response.success) {
        // Update user data in storage
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(response.data));
        return {
          success: true,
          message: response.message || "Cập nhật thông tin thành công",
          user: response.data,
        };
      }

      return {
        success: false,
        message: response.message || "Cập nhật thất bại",
      };
    } catch (error: any) {
      console.error("Update user error:", error);
      return {
        success: false,
        message: error.message || "Có lỗi xảy ra khi cập nhật thông tin",
      };
    }
  }

  // Get current user from API
  static async getCurrentUser(): Promise<User | null> {
    try {
      const token = await this.getToken();
      if (!token) {
        return null;
      }

      const response = await this.apiCall("/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.success) {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(response.data));
        return response.data;
      }

      return null;
    } catch (error) {
      console.error("Get current user error:", error);
      return null;
    }
  }
}
