import { ApiHandler } from '@/lib/axios';
import type { ApiResponse, LoginForm, RegisterForm, User } from '@/types';

export const AuthService = {
  async login(credentials: LoginForm): Promise<ApiResponse<{ user: User; token: string }>> {
    return ApiHandler.post('/auth/login', credentials);
  },

  async register(userData: RegisterForm): Promise<ApiResponse<{ user: User; token: string }>> {
    return ApiHandler.post('/auth/register', userData);
  },

  async logout(): Promise<ApiResponse<null>> {
    return ApiHandler.post('/auth/logout');
  },

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    return ApiHandler.post('/auth/refresh');
  },

  async getProfile(): Promise<ApiResponse<User>> {
    return ApiHandler.get('/auth/profile');
  },

  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    return ApiHandler.patch('/auth/profile', userData);
  },

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<null>> {
    return ApiHandler.post('/auth/change-password', data);
  },
};
