import { QUERY_KEYS, ROUTES } from '@/constants';
import { useToast } from '@/hooks';
import { AuthService } from '@/services';
import { useAuthStore } from '@/store';
import type { CompleteProfilePayload, OtpTokensResponse, User } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

interface AxiosApiError {
  code?: string;
  message?: string;
  response?: {
    status?: number;
    data?: {
      message?: string;
      errors?: string[];
    };
  };
}

function extractMessage(error: AxiosApiError, fallback: string): string {
  return error.response?.data?.message ?? fallback;
}

function shouldInvalidateAuthSession(error: AxiosApiError): boolean {
  const status = error.response?.status;
  // فقط در خطاهای مشخص احراز هویت، وضعیت session را invalidate کنیم.
  // اگر `GET /me` به هر دلیل پاسخ ندهد (network/timeout)، طبق درخواست شما توکن‌ها را پاک نکنیم.
  return status === 401 || status === 403;
}

export const useSendOtp = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: (phone: string) => AuthService.sendOtp(phone),
    onError: (error: AxiosApiError) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      const msg =
        status === 429
          ? 'لطفاً ۶۰ ثانیه صبر کنید و مجدداً درخواست دهید.'
          : extractMessage(error, 'خطا در ارسال کد. لطفاً دوباره تلاش کنید.');
      toast({ title: 'خطا', description: msg, variant: 'destructive' });
    },
  });
};

export const useVerifyOtp = () => {
  const { setTokens } = useAuthStore();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      AuthService.verifyOtp(phone, code),
    onSuccess: (response: OtpTokensResponse) => {
      setTokens(response.accessToken, response.refreshToken);
    },
    onError: (error: AxiosApiError) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      const msg =
        status === 429
          ? 'تعداد تلاش‌ها بیش از حد مجاز است. لطفاً کد جدید دریافت کنید.'
          : extractMessage(error, 'کد وارد شده نادرست یا منقضی است.');
      toast({ title: 'خطا در تأیید کد', description: msg, variant: 'destructive' });
    },
  });
};

export const useCompleteProfile = () => {
  const { tempToken, setTokens, clearTempToken, setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CompleteProfilePayload) => {
      if (!tempToken) throw new Error('توکن موقت یافت نشد. لطفاً دوباره وارد شوید.');
      return AuthService.completeProfile(data, tempToken);
    },
    onSuccess: async (response) => {
      setTokens(response.accessToken, response.refreshToken);
      clearTempToken();
      try {
        const me = await AuthService.getMe();
        setUser(me);
        queryClient.setQueryData([QUERY_KEYS.USER, 'me'], me);
      } catch {
        // user data will be fetched later via useMe
      }
    },
    onError: (error: AxiosApiError) => {
      const status = (error as { response?: { status?: number } }).response?.status;
      const msg =
        status === 401
          ? 'جلسه منقضی شده است. لطفاً دوباره وارد شوید.'
          : status === 409
            ? 'این شماره قبلاً ثبت‌نام کرده است.'
            : extractMessage(error, 'خطا در ثبت اطلاعات. لطفاً دوباره تلاش کنید.');
      toast({ title: 'خطا', description: msg, variant: 'destructive' });
    },
  });
};

export const useMe = () => {
  const { isAuthenticated, invalidateAuthState, setUser } = useAuthStore();

  const query = useQuery({
    queryKey: [QUERY_KEYS.USER, 'me'],
    queryFn: AuthService.getMe,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: false,
    select: (user): User => ({
      ...user,
      firstName: user.firstName?.trim() || '',
      lastName: user.lastName?.trim() || '',
    }),
  });

  useEffect(() => {
    if (query.data) setUser(query.data);
  }, [query.data, setUser]);

  useEffect(() => {
    if (!query.error) return;
    const error = query.error as AxiosApiError;
    if (shouldInvalidateAuthSession(error)) {
      invalidateAuthState();
    }
  }, [query.error, invalidateAuthState]);

  return query;
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: AuthService.logout,
    onSuccess: () => {
      logout();
      queryClient.clear();
      toast({ title: 'خارج شدید', description: 'با موفقیت از حساب خارج شدید.' });
    },
    onError: () => {
      logout();
      queryClient.clear();
    },
  });
};

export const useProfile = () => {
  const { isAuthenticated, invalidateAuthState } = useAuthStore();

  const query = useQuery({
    queryKey: [QUERY_KEYS.USER, 'profile'],
    queryFn: AuthService.getProfile,
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (!query.error) return;
    const error = query.error as AxiosApiError;
    if (shouldInvalidateAuthSession(error)) {
      invalidateAuthState();
    }
  }, [query.error, invalidateAuthState]);

  return query;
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
        toast({ title: 'پروفایل بروزرسانی شد', description: 'اطلاعات شما با موفقیت ذخیره شد.' });
      }
    },
    onError: (error: AxiosApiError) => {
      toast({
        title: 'خطا در بروزرسانی',
        description: extractMessage(error, 'بروزرسانی پروفایل ناموفق بود.'),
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
      toast({ title: 'رمز عبور تغییر کرد', description: 'رمز عبور با موفقیت بروزرسانی شد.' });
    },
    onError: (error: AxiosApiError) => {
      toast({
        title: 'خطا در تغییر رمز',
        description: extractMessage(error, 'تغییر رمز عبور ناموفق بود.'),
        variant: 'destructive',
      });
    },
  });
};
