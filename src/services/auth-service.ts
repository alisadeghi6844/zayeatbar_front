import { ApiHandler } from '@/lib/axios';
import type {
  ApiResponse,
  CompleteProfilePayload,
  OtpTokensResponse,
  User,
  UserType,
} from '@/types';

export type UpdateMePayload = Partial<{
  firstName: string;
  lastName: string;
  nationalCode: string;
  province: string;
  city: string;
  userType: UserType;
  companyName: string;
  companyNationalId: string;
  role: string;
  marketSide: 'BUYER' | 'SELLER' | 'BOTH';
  businessCategoryIds: string[];
  /** معرفی عمومی؛ اختیاری */
  description: string;
}>;

export const AuthService = {
  async sendOtp(phone: string): Promise<{ success: boolean }> {
    return ApiHandler.post('/auth/send-otp', { phone });
  },

  async verifyOtp(phone: string, code: string): Promise<OtpTokensResponse> {
    return ApiHandler.post('/auth/verify-otp', { phone, code });
  },

  async completeProfile(
    data: CompleteProfilePayload,
    tempToken: string
  ): Promise<OtpTokensResponse> {
    return ApiHandler.post('/auth/complete-profile', data, {
      headers: { Authorization: `Bearer ${tempToken}` },
    });
  },

  async getMe(): Promise<User> {
    const response = await ApiHandler.get<User | ApiResponse<User>>('/users/me');
    if ('data' in response && response.data) {
      return response.data;
    }
    return response as User;
  },

  async logout(): Promise<ApiResponse<{ message: string }>> {
    return ApiHandler.post('/auth/logout');
  },

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    return ApiHandler.post('/auth/refresh', { refreshToken });
  },

  async getProfile(): Promise<ApiResponse<User>> {
    return ApiHandler.get('/auth/profile');
  },

  async updateProfile(userData: Partial<User>): Promise<ApiResponse<User>> {
    return ApiHandler.patch('/auth/profile', userData);
  },

  async updateMe(data: UpdateMePayload): Promise<User | ApiResponse<User>> {
    return ApiHandler.patch<User | ApiResponse<User>>('/users/me', data);
  },

  async updateMeAvatar(file: File): Promise<User | ApiResponse<User>> {
    const formData = new FormData();
    formData.append('avatar', file);
    return ApiHandler.patch<User | ApiResponse<User>>('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async deleteMeAvatar(): Promise<User | ApiResponse<User>> {
    return ApiHandler.delete<User | ApiResponse<User>>('/users/me/avatar');
  },

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<null>> {
    return ApiHandler.post('/auth/change-password', data);
  },
};
