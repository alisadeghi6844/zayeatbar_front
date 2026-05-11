'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { useMe, useSendOtp, useVerifyOtp } from '@/hooks/queries';
import { Input } from '@/shared/ui/input';
import { useAuthStore } from '@/store';
import { cn } from '@/utils/cn';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';

type Step = 'phone' | 'otp';

const RESEND_DURATION = 120;
const OTP_LENGTH = 5;
const OTP_SLOT_IDS = ['otp-1', 'otp-2', 'otp-3', 'otp-4', 'otp-5'] as const;

function formatTimer(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function formatDisplayPhone(digits: string) {
  const d = digits.startsWith('0') ? digits.slice(1) : digits;
  if (d.length <= 3) return `0${d}`;
  if (d.length <= 6) return `0${d.slice(0, 3)} ${d.slice(3)}`;
  return `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

export const AuthForm = ({
  mode = 'page',
  onAuthenticated,
}: {
  mode?: 'page' | 'modal';
  onAuthenticated?: () => void;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuthStore();
  const { data: me, isLoading: isMeLoading, isError: isMeError } = useMe();
  const sendOtpMutation = useSendOtp();
  const verifyOtpMutation = useVerifyOtp();

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(RESEND_DURATION);
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastAutoSubmittedCode, setLastAutoSubmittedCode] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (step !== 'otp') return;
    setTimer(RESEND_DURATION);
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const normalizedPhone = phone.startsWith('0') ? phone.slice(1) : phone;
  const phoneValid = normalizedPhone.length === 10;
  const redirectParam = searchParams.get('redirect') || '';
  const redirectTarget =
    redirectParam.startsWith('/') && !redirectParam.startsWith('/auth')
      ? redirectParam
      : ROUTES.LISTINGS;
  const isModalMode = mode === 'modal';

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setIsHydrated(true);
      return;
    }

    const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
      setIsHydrated(true);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    if (step !== 'phone') return;
    phoneInputRef.current?.focus({ preventScroll: true });
  }, [isHydrated, step]);

  useEffect(() => {
    if (!isHydrated) return;
    if (step !== 'otp') return;
    otpRefs.current[0]?.focus({ preventScroll: true });
  }, [isHydrated, step]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) return;
    if (isMeLoading) return;

    // اگر توکن داریم ولی `GET /me` پاسخ نداد، کاربر را لاگین در نظر نمی‌گیریم
    // و اجازه می‌دهیم فرم ورود نمایش داده شود (توکن‌ها پاک نمی‌شوند).
    if (me && !isMeError) {
      if (isModalMode) {
        onAuthenticated?.();
      } else {
        router.replace(redirectTarget);
      }
    }
  }, [
    isAuthenticated,
    isHydrated,
    isModalMode,
    onAuthenticated,
    redirectTarget,
    router,
    isMeLoading,
    me,
    isMeError,
  ]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneValid || sendOtpMutation.isPending) return;
    try {
      await sendOtpMutation.mutateAsync(normalizedPhone);
      setOtp(Array(OTP_LENGTH).fill(''));
      setStep('otp');
    } catch {
      // error handled in hook
    }
  };

  const fillOtpFromDigits = (digits: string, startIndex = 0) => {
    const cleaned = digits.replace(/\D/g, '');
    if (!cleaned) return;
    const next = [...otp];
    let writeIndex = startIndex;
    for (const ch of cleaned) {
      if (writeIndex >= OTP_LENGTH) break;
      next[writeIndex] = ch;
      writeIndex += 1;
    }
    setOtp(next);
    const focusIndex = Math.min(writeIndex, OTP_LENGTH - 1);
    otpRefs.current[focusIndex]?.focus();
  };

  const handleOtpChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) {
      const next = [...otp];
      next[index] = '';
      setOtp(next);
      return;
    }
    if (digits.length > 1) {
      fillOtpFromDigits(digits, index);
      return;
    }
    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    if (index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!text) return;
    e.preventDefault();
    fillOtpFromDigits(text, 0);
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < OTP_LENGTH || verifyOtpMutation.isPending) return;
    try {
      await verifyOtpMutation.mutateAsync({ phone: normalizedPhone, code });
      if (isModalMode) {
        onAuthenticated?.();
      } else {
        router.push(redirectTarget);
      }
    } catch {
      // error handled in hook
    }
  };

  useEffect(() => {
    if (step !== 'otp') return;
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      if (lastAutoSubmittedCode) setLastAutoSubmittedCode('');
      return;
    }
    if (verifyOtpMutation.isPending || code === lastAutoSubmittedCode) return;

    setLastAutoSubmittedCode(code);
    void (async () => {
      try {
        await verifyOtpMutation.mutateAsync({ phone: normalizedPhone, code });
        if (isModalMode) {
          onAuthenticated?.();
        } else {
          router.push(redirectTarget);
        }
      } catch {
        // error handled in hook
      }
    })();
  }, [
    step,
    otp,
    verifyOtpMutation,
    normalizedPhone,
    lastAutoSubmittedCode,
    redirectTarget,
    router,
    isModalMode,
    onAuthenticated,
  ]);

  const handleResend = async () => {
    if (sendOtpMutation.isPending) return;
    try {
      if (!phoneValid) return;
      await sendOtpMutation.mutateAsync(normalizedPhone);
      setTimer(RESEND_DURATION);
      setOtp(Array(OTP_LENGTH).fill(''));
    } catch {
      // error handled in hook
    }
  };

  if (!isHydrated) {
    if (isModalMode) {
      return (
        <div dir="rtl" className="w-full bg-transparent">
          <div className="mx-auto w-full max-w-[460px] rounded-[24px] bg-card p-10">
            <p className="text-sm text-muted-foreground text-center">در حال بارگذاری فرم ورود...</p>
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      dir="rtl"
      className={cn(
        isModalMode
          ? 'w-full bg-transparent'
          : 'flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center bg-background p-6 max-sm:h-[calc(100dvh-64px-72px)] max-sm:min-h-0 max-sm:overflow-hidden max-sm:px-4 max-sm:py-2'
      )}
    >
      <div
        className={cn(
          'bg-card w-full max-w-[460px] rounded-[24px] p-10 relative overflow-hidden',
          isModalMode
            ? 'mx-auto rounded-xl shadow-none border border-border/70'
            : 'shadow-[0_12px_40px_rgba(0,0,0,0.04),0_2px_6px_rgba(0,0,0,0.02)] max-sm:max-w-[360px] max-sm:rounded-2xl max-sm:border-none max-sm:bg-transparent max-sm:p-4 max-sm:shadow-none'
        )}
      >
        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit}>
            <div className="text-center mb-8">
              <Link
                href={ROUTES.HOME}
                className="mb-6 inline-flex items-center justify-center transition-opacity hover:opacity-80 max-sm:hidden"
                aria-label="صفحه اصلی"
              >
                <Image
                  src={config.branding.logoPath}
                  alt="Logo"
                  width={132}
                  height={40}
                  className="h-10 w-auto"
                  priority
                />
              </Link>
              <h1 className="text-[22px] font-extrabold text-foreground m-0 mb-2.5">ورود</h1>
              <p className="text-sm text-muted-foreground m-0 leading-relaxed">
                برای ادامه، لطفاً شماره موبایل خود را وارد کنید.
              </p>
            </div>

            <div className="flex flex-col gap-2 mb-6">
              <label htmlFor="auth-phone-input" className="text-[13px] font-bold text-foreground">
                شماره موبایل
              </label>
              <div
                dir="ltr"
                className="flex border border-border rounded-xl bg-muted/30 h-[52px] transition-all duration-200 overflow-hidden focus-within:border-primary focus-within:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)] focus-within:bg-card"
              >
                <div className="flex items-center px-4 bg-muted/50 border-r border-border text-muted-foreground font-semibold text-[15px] select-none shrink-0">
                  +98
                </div>
                <Input
                  ref={phoneInputRef}
                  id="auth-phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  placeholder="912 345 6789"
                  dir="ltr"
                  autoFocus
                  className="flex-1 !h-auto border-none bg-transparent px-4 text-base font-semibold text-foreground shadow-none ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 tracking-widest placeholder:text-muted-foreground placeholder:font-medium placeholder:tracking-normal"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!phoneValid || sendOtpMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-primary text-primary-foreground text-[15px] font-bold cursor-pointer transition-all duration-200 hover:brightness-90 hover:shadow-[0_4px_12px_hsl(var(--primary)/0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendOtpMutation.isPending ? 'در حال ارسال...' : 'تایید و دریافت کد'}
            </button>

            <p className="text-xs text-muted-foreground text-center mt-6 leading-relaxed">
              با ورود، شما{' '}
              <Link
                href={ROUTES.TERMS}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-bold"
              >
                شرایط و قوانین
              </Link>{' '}
              استفاده از خدمات {config.app.name.fa} را می‌پذیرید.
            </p>

            {!isModalMode ? (
              <div className="mt-4 flex justify-center max-sm:hidden">
                <Link
                  href={ROUTES.HOME}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                  بازگشت به صفحه اصلی
                </Link>
              </div>
            ) : null}
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit}>
            <button
              type="button"
              onClick={() => setStep('phone')}
              title="بازگشت"
              className="absolute top-8 right-8 w-10 h-10 rounded-full flex items-center justify-center bg-muted/50 text-muted-foreground cursor-pointer transition-all duration-200 hover:bg-border hover:text-foreground max-sm:top-6 max-sm:right-6"
            >
              <ArrowRight className="w-5 h-5" />
            </button>

            <div className="text-center mb-8">
              <Link
                href={ROUTES.HOME}
                className="mb-6 inline-flex items-center justify-center transition-opacity hover:opacity-80 max-sm:hidden"
                aria-label="صفحه اصلی"
              >
                <Image
                  src={config.branding.logoPath}
                  alt="Logo"
                  width={132}
                  height={40}
                  className="h-10 w-auto"
                  priority
                />
              </Link>
              <h1 className="text-[22px] font-extrabold text-foreground m-0 mb-2.5">کد تایید</h1>
              <p className="text-sm text-muted-foreground m-0 leading-relaxed">
                کد ۵ رقمی پیامک شده به شماره{' '}
                <span dir="ltr" className="font-bold text-foreground inline-block mx-1">
                  {formatDisplayPhone(phone)}
                </span>{' '}
                را وارد کنید.
              </p>
            </div>

            <div dir="ltr" className="flex justify-center gap-3 mb-8" onPaste={handleOtpPaste}>
              {OTP_SLOT_IDS.map((slotId, index) => {
                const digit = otp[index];
                return (
                  <Input
                    key={slotId}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    // iOS AutoFill often only fills first char if maxLength=1.
                    // Let the first slot accept full OTP, then we split it in `handleOtpChange`.
                    maxLength={index === 0 ? OTP_LENGTH : 1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    placeholder="-"
                    autoFocus={index === 0}
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    name={index === 0 ? 'one-time-code' : slotId}
                    aria-label={`رقم ${index + 1} کد تایید`}
                    className={cn(
                      'w-[52px] !h-14 rounded-xl border-[1.5px] bg-muted/30 text-center text-2xl font-bold text-foreground cursor-text transition-all duration-200 shadow-none ring-0',
                      'focus-visible:border-primary focus-visible:bg-card focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)] focus-visible:ring-0 focus-visible:ring-offset-0',
                      'max-sm:w-12 max-sm:h-[52px] max-sm:text-xl',
                      digit ? 'border-primary bg-card' : 'border-border'
                    )}
                  />
                );
              })}
            </div>

            <button
              type="submit"
              disabled={otp.join('').length < OTP_LENGTH || verifyOtpMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-primary text-primary-foreground text-[15px] font-bold cursor-pointer transition-all duration-200 hover:brightness-90 hover:shadow-[0_4px_12px_hsl(var(--primary)/0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {verifyOtpMutation.isPending ? 'در حال تأیید...' : 'تایید و ورود'}
            </button>

            <div className="flex justify-center items-center gap-1.5 text-[13px] text-muted-foreground mt-5">
              {timer > 0 ? (
                <>
                  ارسال مجدد کد تا{' '}
                  <span className="font-bold font-mono text-sm">{formatTimer(timer)}</span> دیگر
                </>
              ) : (
                <>
                  کد را دریافت نکردید؟{' '}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={sendOtpMutation.isPending}
                    className="text-primary font-bold cursor-pointer disabled:opacity-50"
                  >
                    {sendOtpMutation.isPending ? 'در حال ارسال...' : 'ارسال مجدد'}
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
