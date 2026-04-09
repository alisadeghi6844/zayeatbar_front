import { QUERY_KEYS } from '@/constants';
import { useToast } from '@/hooks';
import { AuthService } from '@/services';
import { useAuthStore } from '@/store';
import type { LoginForm, RegisterForm, User } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export const useLogin = () => {
  const { login } = useAuthStore();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (credentials: LoginForm) => AuthService.login(credentials),
    onSuccess: (response) => {
      if (response.success) {
        login(response.data.user, response.data.token);
        toast({
          title: 'Welcome back!',
          description: 'You have been successfully logged in.',
        });
      }
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Login failed',
        description: error.response?.data?.message || 'An error occurred during login.',
        variant: 'destructive',
      });
    },
  });
};

export const useRegister = () => {
  const { login } = useAuthStore();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (userData: RegisterForm) => AuthService.register(userData),
    onSuccess: (response) => {
      if (response.success) {
        login(response.data.user, response.data.token);
        toast({
          title: 'Account created!',
          description: 'Welcome to our marketplace platform.',
        });
      }
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Registration failed',
        description: error.response?.data?.message || 'An error occurred during registration.',
        variant: 'destructive',
      });
    },
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AuthService.logout,
    onSuccess: () => {
      logout();
      // Clear all cached data on logout
      queryClient.clear();
      toast({
        title: 'Logged out',
        description: 'You have been successfully logged out.',
      });
    },
    onError: () => {
      // Even if the API call fails, we should logout locally
      logout();
      queryClient.clear();
    },
  });
};

export const useProfile = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: [QUERY_KEYS.USER, 'profile'],
    queryFn: AuthService.getProfile,
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (userData: Partial<User>) => AuthService.updateProfile(userData),
    onSuccess: (response) => {
      if (response.success) {
        setUser(response.data);
        queryClient.setQueryData([QUERY_KEYS.USER, 'profile'], response);
        toast({
          title: 'Profile updated',
          description: 'Your profile has been successfully updated.',
        });
      }
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Update failed',
        description: error.response?.data?.message || 'Failed to update profile.',
        variant: 'destructive',
      });
    },
  });
};

export const useChangePassword = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      AuthService.changePassword(data),
    onSuccess: () => {
      toast({
        title: 'Password changed',
        description: 'Your password has been successfully updated.',
      });
    },
    onError: (error: ApiError) => {
      toast({
        title: 'Password change failed',
        description: error.response?.data?.message || 'Failed to change password.',
        variant: 'destructive',
      });
    },
  });
};
