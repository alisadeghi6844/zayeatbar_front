'use client';

import { config } from '@/config';
import { ROUTES } from '@/constants';
import { useCompleteProfile } from '@/hooks/queries';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { useAuthStore } from '@/store';
import { UserType } from '@/types';
import { Input } from '@/ui/input';
import { Textarea } from '@/ui/textarea';
import { cn } from '@/utils/cn';
import { ArrowLeft, Box, Building, Building2, CheckCircle2, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

const inputBase =
  'h-12 px-4 rounded-xl border border-border bg-background text-foreground text-[15px] w-full transition-all duration-200 outline-none placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:bg-card focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]';
const validInputClass =
  'border-green-500 bg-green-500/[0.02] ps-11 focus:shadow-[0_0_0_3px_rgba(34,197,94,0.15)] focus:border-green-500';

const labelBase = 'text-[13px] font-bold text-foreground';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-base font-extrabold text-foreground mb-5 flex items-center gap-2.5">
      <span className="w-1 h-[18px] bg-primary rounded-sm shrink-0" />
      {children}
    </div>
  );
}

export const OnboardingForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { tempToken } = useAuthStore();
  const completeProfileMutation = useCompleteProfile();

  const [userType, setUserType] = useState<UserType>(UserType.INDIVIDUAL);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [profileDescription, setProfileDescription] = useState('');
  const redirectParam = searchParams.get('redirect') || '';
  const redirectTarget =
    redirectParam.startsWith('/') && !redirectParam.startsWith('/auth')
      ? redirectParam
      : ROUTES.DASHBOARD;

  useEffect(() => {
    if (!tempToken) {
      router.replace(`${ROUTES.LOGIN}?redirect=${encodeURIComponent(redirectTarget)}`);
    }
  }, [tempToken, router, redirectTarget]);

  const firstNameValid = firstName.trim().length >= 2;
  const lastNameValid = lastName.trim().length >= 2;
  const companyNameValid = companyName.trim().length >= 2;
  const jobRoleValid = jobRole.trim().length >= 1;
  const provinceValid = province.trim().length > 0;
  const cityValid = city.trim().length > 0;

  const isCompany = userType === UserType.COMPANY;

  const canSubmit =
    firstName.trim().length >= 2 &&
    lastName.trim().length >= 2 &&
    province &&
    city &&
    (!isCompany || (companyName.trim().length >= 2 && jobRole.trim().length >= 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || completeProfileMutation.isPending) return;
    try {
      await completeProfileMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        province,
        city,
        userType,
        ...(isCompany && {
          companyName: companyName.trim(),
          role: jobRole.trim(),
        }),
        ...(profileDescription.trim() ? { description: profileDescription.trim() } : {}),
      });
      router.push(redirectTarget);
    } catch {
      // error handled in hook
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col items-center justify-center p-10 bg-background max-md:p-0 max-md:justify-start"
    >
      <div className="bg-card w-full max-w-[640px] rounded-[24px] shadow-[0_12px_40px_rgba(0,0,0,0.04),0_2px_6px_rgba(0,0,0,0.02)] p-12 relative max-md:rounded-none max-md:shadow-none max-md:min-h-screen max-md:pb-32 max-md:px-6">
        <div className="text-center mb-10 max-md:mb-8">
          <div className="inline-flex items-center gap-3 text-[22px] font-extrabold text-primary mb-6">
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <Box className="w-6 h-6 text-primary" />
            </div>
            {config.app.name.fa}
          </div>
          <h1 className="text-2xl font-extrabold text-foreground m-0 mb-3 max-md:text-[22px]">
            تکمیل اطلاعات کاربری
          </h1>
          <p className="text-[15px] text-muted-foreground m-0 leading-relaxed">
            لطفاً نوع حساب کاربری و اطلاعات پایه‌ای خود را وارد کنید تا دسترسی شما فعال شود.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <div className="grid grid-cols-2 gap-4 mb-10 max-sm:grid-cols-1">
            <TypeCard
              active={userType === UserType.INDIVIDUAL}
              onClick={() => setUserType(UserType.INDIVIDUAL)}
              icon={<User className="w-6 h-6" />}
              title="شخص حقیقی"
              description="خرید برای استفاده شخصی و روزمره"
            />
            <TypeCard
              active={userType === UserType.COMPANY}
              onClick={() => setUserType(UserType.COMPANY)}
              icon={<Building2 className="w-6 h-6" />}
              title="شخص حقوقی / شرکت"
              description="خرید سازمانی و همکاران تجاری"
            />
          </div>

          <div>
            <SectionTitle>اطلاعات هویتی</SectionTitle>
            <div className="grid grid-cols-2 gap-5 mb-2 max-sm:grid-cols-1">
              <div className="flex flex-col gap-2">
                <label htmlFor="first-name" className={labelBase}>
                  نام <span className="text-destructive me-1">*</span>
                </label>
                <div className="relative flex items-center">
                  <Input
                    id="first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: علی"
                    autoFocus
                    className={cn(inputBase, firstNameValid && validInputClass)}
                  />
                  {firstNameValid && (
                    <CheckCircle2 className="absolute start-3.5 w-5 h-5 text-green-500 pointer-events-none" />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="last-name" className={labelBase}>
                  نام خانوادگی <span className="text-destructive me-1">*</span>
                </label>
                <div className="relative flex items-center">
                  <Input
                    id="last-name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: محمدی"
                    className={cn(inputBase, lastNameValid && validInputClass)}
                  />
                  {lastNameValid && (
                    <CheckCircle2 className="absolute start-3.5 w-5 h-5 text-green-500 pointer-events-none" />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            className={cn(
              'grid transition-all duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
              isCompany ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            )}
          >
            <div className="overflow-hidden">
              <div
                className={cn(
                  'transition-all duration-300',
                  isCompany ? 'opacity-100 mt-8 mb-2' : 'opacity-0'
                )}
              >
                <div className="text-base font-extrabold text-foreground mb-5 flex items-center gap-2.5">
                  <Building className="w-[18px] h-[18px] text-primary shrink-0" />
                  اطلاعات سازمانی
                </div>
                <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="company-name" className={labelBase}>
                      نام قانونی شرکت <span className="text-destructive me-1">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Input
                        id="company-name"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="نام ثبت شده شرکت"
                        className={cn(inputBase, companyNameValid && validInputClass)}
                        tabIndex={isCompany ? 0 : -1}
                      />
                      {companyNameValid && (
                        <CheckCircle2 className="absolute start-3.5 w-5 h-5 text-green-500 pointer-events-none" />
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="job-role" className={labelBase}>
                      سمت شغلی شما <span className="text-destructive me-1">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Input
                        id="job-role"
                        type="text"
                        value={jobRole}
                        onChange={(e) => setJobRole(e.target.value)}
                        placeholder="مثال: مدیر خرید"
                        className={cn(inputBase, jobRoleValid && validInputClass)}
                        tabIndex={isCompany ? 0 : -1}
                      />
                      {jobRoleValid && (
                        <CheckCircle2 className="absolute start-3.5 w-5 h-5 text-green-500 pointer-events-none" />
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="national-id" className={labelBase}>
                      شناسه ملی
                    </label>
                    <Input
                      id="national-id"
                      type="text"
                      placeholder="شناسه ۱۱ رقمی (اختیاری)"
                      dir="ltr"
                      className={cn(inputBase, 'text-right')}
                      tabIndex={isCompany ? 0 : -1}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="landline-phone" className={labelBase}>
                      شماره تماس ثابت
                    </label>
                    <Input
                      id="landline-phone"
                      type="tel"
                      placeholder="با پیش‌شماره (اختیاری)"
                      dir="ltr"
                      className={cn(inputBase, 'text-right')}
                      tabIndex={isCompany ? 0 : -1}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <SectionTitle>آدرس و موقعیت</SectionTitle>
            <ProvinceCitySelect
              province={province}
              city={city}
              onProvinceChange={(value) => {
                setProvince(value);
                setCity('');
              }}
              onCityChange={setCity}
              provinceValid={provinceValid}
              cityValid={cityValid}
            />
          </div>

          <div className="mt-8">
            <SectionTitle>معرفی کوتاه (اختیاری)</SectionTitle>
            <p className="mb-4 text-[13px] leading-relaxed text-muted-foreground">
              در صورت تمایل درباره فعالیت خود بنویسید؛ برای ادامه و احراز سطح ۲ لازم نیست.
            </p>
            <Textarea
              id="onboarding-description"
              value={profileDescription}
              onChange={(e) => setProfileDescription(e.target.value)}
              placeholder="متن را بعداً هم از حساب کاربری می‌توانید ویرایش کنید."
              className={cn(inputBase, 'min-h-[100px] resize-y py-3')}
              maxLength={4000}
            />
          </div>

          <div className="mt-12 pt-8 border-t border-border max-sm:fixed max-sm:bottom-0 max-sm:inset-x-0 max-sm:bg-card max-sm:px-6 max-sm:py-4 max-sm:pb-6 max-sm:mt-0 max-sm:shadow-[0_-4px_16px_rgba(0,0,0,0.06)] max-sm:z-50">
            <Link
              href={ROUTES.HOME}
              className="w-full inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl border border-border bg-background text-foreground text-[14px] font-semibold transition-all duration-200 hover:bg-muted mb-3"
            >
              بازگشت به خانه
            </Link>
            <button
              type="submit"
              disabled={!canSubmit || completeProfileMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-primary text-primary-foreground text-[15px] font-bold transition-all duration-200 hover:brightness-90 hover:shadow-[0_4px_12px_hsl(var(--primary)/0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {completeProfileMutation.isPending ? 'در حال ثبت...' : 'تایید و ادامه'}
              {!completeProfileMutation.isPending && (
                <ArrowLeft className="w-[18px] h-[18px] ms-1" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

function TypeCard({
  active,
  onClick,
  icon,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-start gap-4 p-5 rounded-2xl border-[1.5px] cursor-pointer transition-all duration-200 text-right w-full',
        active
          ? 'border-primary bg-primary/[0.03] shadow-[0_4px_12px_hsl(var(--primary)/0.08)]'
          : 'border-border bg-card hover:border-slate-300 hover:bg-background'
      )}
    >
      <div
        className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200',
          active ? 'bg-primary text-primary-foreground' : 'bg-primary/5 text-primary'
        )}
      >
        {icon}
      </div>
      <div className="flex-1 text-right">
        <div className="text-base font-extrabold text-foreground mb-1">{title}</div>
        <div className="text-[13px] text-muted-foreground">{description}</div>
      </div>
      <div
        className={cn(
          'w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200',
          active ? 'border-primary bg-primary' : 'border-slate-300'
        )}
      >
        {active && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
      </div>
    </button>
  );
}
