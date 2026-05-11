'use client';

import { config } from '@/config';
import { MARKET_SIDE_OPTIONS, QUERY_KEYS, USER_TYPE_OPTIONS } from '@/constants';
import { useMe, useToast } from '@/hooks';
import { AuthService, type UpdateMePayload } from '@/services';
import { BusinessCategoryMultiSelect } from '@/shared/components/common/business-category-multi-select';
import { ProvinceCitySelect } from '@/shared/components/common/province-city-select';
import { ValidatedInput } from '@/shared/components/common/validated-input';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { AppSelect, type SelectOption } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import { UserType } from '@/types';
import { isValidNationalCode } from '@/utils';
import { cn } from '@/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Camera,
  CheckCircle2,
  Circle,
  Contact,
  Image as ImageIcon,
  Save,
  Shield,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type AccountUser = {
  id: string;
  phone?: string;
  avatar?: string | null;
  avatarPath?: string | null;
  nationalCode?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  province?: string | null;
  city?: string | null;
  userType?: UserType | null;
  companyName?: string | null;
  companyNationalId?: string | null;
  role?: string | null;
  marketSide?: 'BUYER' | 'SELLER' | 'BOTH' | null;
  /** آرایه uuid یا شیء `{ id, name }` از `/users/me` */
  businessCategoryIds?: string[] | Array<{ id: string; name?: string | null }> | null;
  /** معرفی عمومی؛ اختیاری */
  description?: string | null;
  verificationLevel?:
    | 'LEVEL_1_LOGGED_IN'
    | 'LEVEL_2_PROFILE_COMPLETED'
    | 'LEVEL_3_DOCUMENTS_UPLOADED'
    | null;
};

const inputBase =
  'h-11 rounded-md border-border bg-input px-3 text-sm placeholder:text-muted-foreground/80 focus-visible:border-primary';
const labelBase = 'text-[13px] font-bold text-foreground';

const verificationSteps = [
  {
    key: 'LEVEL_1_LOGGED_IN',
    title: 'سطح ۱: ورود با شماره موبایل',
    action: 'انجام شده',
  },
  {
    key: 'LEVEL_2_PROFILE_COMPLETED',
    title: 'سطح ۲: تکمیل پروفایل',
    action: 'تکمیل اطلاعات',
  },
  {
    key: 'LEVEL_3_DOCUMENTS_UPLOADED',
    title: 'سطح ۳: بارگذاری مدارک',
    action: 'شروع احراز سطح ۳',
  },
] as const;

function verificationIndex(level?: AccountUser['verificationLevel']) {
  if (level === 'LEVEL_3_DOCUMENTS_UPLOADED') return 2;
  if (level === 'LEVEL_2_PROFILE_COMPLETED') return 1;
  return 0;
}

function buildAvatarUrl(avatarPath?: string | null) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) return avatarPath;
  const baseUrl = config.api.baseUrl.replace(/\/api\/?$/, '');
  return `${baseUrl}${avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`}`;
}

function unwrapUserResponse(payload: unknown): AccountUser {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const data = (payload as { data?: unknown }).data;
    if (data && typeof data === 'object') return data as AccountUser;
  }
  return (payload ?? {}) as AccountUser;
}

function parseBusinessCategoryIdsFromMe(raw: AccountUser['businessCategoryIds']): {
  ids: string[];
  labels: Record<string, string>;
} {
  const labels: Record<string, string> = {};
  const ids: string[] = [];
  if (!raw || !Array.isArray(raw)) return { ids, labels };

  for (const item of raw) {
    if (typeof item === 'string') {
      const id = item.trim();
      if (id) ids.push(id);
      continue;
    }
    if (item && typeof item === 'object' && typeof item.id === 'string') {
      const id = item.id.trim();
      if (!id) continue;
      ids.push(id);
      const nm = typeof item.name === 'string' ? item.name.trim() : '';
      if (nm) labels[id] = nm;
    }
  }

  return { ids: [...new Set(ids)], labels };
}

/** تیک سبز «مقدار از /me موجود است» — جدا از دکمه‌های حذف مولتی‌سلکت */
function SavedProfileCheck({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-flex shrink-0', className)}
      aria-label="مقدار ذخیره‌شده از سرور دریافت شده"
      title="مقدار ذخیره‌شده از سرور دریافت شده"
    >
      <CheckCircle2 className="size-5 text-emerald-500" aria-hidden />
    </span>
  );
}

export function AccountProfilePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { data: meData, isLoading } = useMe();

  const profile = meData as AccountUser | undefined;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [userType, setUserType] = useState<UserType>(UserType.INDIVIDUAL);
  const [companyName, setCompanyName] = useState('');
  const [companyNationalId, setCompanyNationalId] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [marketSide, setMarketSide] = useState<'BUYER' | 'SELLER' | 'BOTH' | ''>('');
  const [businessCategoryIds, setBusinessCategoryIds] = useState<string[]>([]);
  const [businessCategoryLabelHints, setBusinessCategoryLabelHints] = useState<
    Record<string, string>
  >({});
  const [description, setDescription] = useState('');
  const [helpStepKey, setHelpStepKey] = useState<(typeof verificationSteps)[number]['key'] | null>(
    null
  );

  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.firstName ?? '');
    setLastName(profile.lastName ?? '');
    setNationalCode(profile.nationalCode ?? '');
    setProvince(profile.province ?? '');
    setCity(profile.city ?? '');
    setUserType(profile.userType ?? UserType.INDIVIDUAL);
    setCompanyName(profile.companyName ?? '');
    setCompanyNationalId(profile.companyNationalId ?? '');
    setJobRole(profile.role ?? '');
    setMarketSide(profile.marketSide ?? '');
    const parsedCats = parseBusinessCategoryIdsFromMe(profile.businessCategoryIds);
    setBusinessCategoryIds(parsedCats.ids);
    setBusinessCategoryLabelHints(parsedCats.labels);
    setDescription(profile.description ?? '');
  }, [profile]);

  const selectedUserType = useMemo(
    () => USER_TYPE_OPTIONS.find((option) => option.value === userType) ?? null,
    [userType]
  );
  const isCompany = userType === UserType.COMPANY;
  const selectedMarketSide = useMemo(
    () => MARKET_SIDE_OPTIONS.find((option) => option.value === marketSide) ?? null,
    [marketSide]
  );

  const isSellerOrBoth = marketSide === 'SELLER' || marketSide === 'BOTH';

  const shouldValidateAllFieldsOnEdit =
    profile?.verificationLevel === 'LEVEL_2_PROFILE_COMPLETED' ||
    profile?.verificationLevel === 'LEVEL_3_DOCUMENTS_UPLOADED';

  const fieldValidation = useMemo(() => {
    const firstNameValid = firstName.trim().length >= 2;
    const lastNameValid = lastName.trim().length >= 2;
    const nationalCodeValid =
      (shouldValidateAllFieldsOnEdit &&
        nationalCode.trim().length > 0 &&
        isValidNationalCode(nationalCode.trim())) ||
      (!shouldValidateAllFieldsOnEdit &&
        (nationalCode.trim().length === 0 || isValidNationalCode(nationalCode.trim())));
    const provinceValid = province.trim().length > 0;
    const cityValid = city.trim().length > 0;
    const marketSideValid = !marketSide || MARKET_SIDE_OPTIONS.some((o) => o.value === marketSide);

    const companyNameValid = !isCompany || companyName.trim().length >= 2;
    const companyNationalIdValid = !isCompany || /^\d{11}$/.test(companyNationalId.trim());
    const roleValid = !isCompany || jobRole.trim().length >= 2;

    const isSellerOrBoth = marketSide === 'SELLER' || marketSide === 'BOTH';
    const businessCategoryIdsValid = !isSellerOrBoth || businessCategoryIds.length > 0;

    return {
      firstNameValid,
      lastNameValid,
      nationalCodeValid,
      provinceValid,
      cityValid,
      marketSideValid,
      companyNameValid,
      companyNationalIdValid,
      roleValid,
      businessCategoryIdsValid,
      nationalCodeError:
        shouldValidateAllFieldsOnEdit && nationalCode.trim().length === 0
          ? 'کد ملی الزامی است.'
          : nationalCode.trim().length > 0 && !isValidNationalCode(nationalCode.trim())
            ? 'کد ملی معتبر نیست.'
            : undefined,
      companyNameError:
        isCompany && !companyNameValid ? 'نام شرکت / فروشگاه الزامی است.' : undefined,
      companyNationalIdError:
        isCompany && !companyNationalIdValid
          ? 'شناسه ملی شرکت الزامی است و باید ۱۱ رقم باشد.'
          : undefined,
      roleError: isCompany && !roleValid ? 'سمت سازمانی الزامی است.' : undefined,
      businessCategoryIdsError:
        isSellerOrBoth && !businessCategoryIdsValid
          ? 'انتخاب دسته‌بندی کسب‌وکار الزامی است.'
          : undefined,
      isLevelTwoFormValid:
        firstNameValid &&
        lastNameValid &&
        nationalCodeValid &&
        provinceValid &&
        cityValid &&
        marketSideValid &&
        companyNameValid &&
        companyNationalIdValid &&
        roleValid &&
        businessCategoryIdsValid,
    };
  }, [
    firstName,
    lastName,
    nationalCode,
    province,
    city,
    marketSide,
    isCompany,
    companyName,
    companyNationalId,
    jobRole,
    shouldValidateAllFieldsOnEdit,
    businessCategoryIds,
  ]);

  // نمایش مراحل احراز فقط باید از مقدار واقعی API در /users/me بیاید.
  const currentVerificationIndex = verificationIndex(profile?.verificationLevel);
  const verificationProgress = ((currentVerificationIndex + 1) / verificationSteps.length) * 100;

  /** فقط برای نمایش تیک؛ منبع `profile` (آخرین /me)، نه لزوماً تطابق بلادرنگ با ورودی */
  const savedFilled = useMemo(() => {
    const empty = {
      firstName: false,
      lastName: false,
      phone: false,
      nationalCode: false,
      userType: false,
      marketSide: false,
      provinceCity: false,
      companyName: false,
      companyNationalId: false,
      jobRole: false,
      description: false,
    };
    if (!profile) return empty;

    const ncRaw = profile.nationalCode?.trim() ?? '';
    const ncFilled = ncRaw.length > 0 && isValidNationalCode(ncRaw);
    return {
      firstName: (profile.firstName?.trim()?.length ?? 0) >= 2,
      lastName: (profile.lastName?.trim()?.length ?? 0) >= 2,
      phone: Boolean(profile.phone?.trim()),
      nationalCode: ncFilled,
      userType: true,
      marketSide: Boolean(profile.marketSide),
      provinceCity: Boolean(profile.province?.trim()) && Boolean(profile.city?.trim()),
      companyName:
        profile.userType === UserType.COMPANY
          ? (profile.companyName?.trim()?.length ?? 0) >= 2
          : false,
      companyNationalId:
        profile.userType === UserType.COMPANY &&
        /^\d{11}$/.test((profile.companyNationalId ?? '').trim()),
      jobRole:
        profile.userType === UserType.COMPANY ? (profile.role?.trim()?.length ?? 0) >= 2 : false,
      description: Boolean((profile.description ?? '').trim()),
    };
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!profile) return null;
      if (shouldValidateAllFieldsOnEdit && !fieldValidation.isLevelTwoFormValid) {
        throw new Error('FORM_VALIDATION');
      }

      const payload: UpdateMePayload = {};

      if (firstName.trim() !== (profile.firstName ?? '')) payload.firstName = firstName.trim();
      if (lastName.trim() !== (profile.lastName ?? '')) payload.lastName = lastName.trim();
      if (nationalCode.trim() !== (profile.nationalCode ?? ''))
        payload.nationalCode = nationalCode.trim();
      if (province !== (profile.province ?? '')) payload.province = province;
      if (city !== (profile.city ?? '')) payload.city = city;
      if (userType !== (profile.userType ?? UserType.INDIVIDUAL)) payload.userType = userType;
      if (marketSide !== (profile.marketSide ?? '')) {
        if (marketSide) payload.marketSide = marketSide;
      }
      if (isSellerOrBoth && businessCategoryIds.length > 0) {
        payload.businessCategoryIds = businessCategoryIds;
      }

      if (userType === UserType.COMPANY) {
        if (companyName.trim() !== (profile.companyName ?? ''))
          payload.companyName = companyName.trim();
        if (companyNationalId.trim() !== (profile.companyNationalId ?? '')) {
          payload.companyNationalId = companyNationalId.trim();
        }
        if (jobRole.trim() !== (profile.role ?? '')) payload.role = jobRole.trim();
      }

      const nextDescription = description.trim();
      const prevDescription = (profile.description ?? '').trim();
      if (nextDescription !== prevDescription) payload.description = nextDescription;

      if (Object.keys(payload).length === 0) return profile;
      return unwrapUserResponse(await AuthService.updateMe(payload));
    },
    onSuccess: (updatedUser) => {
      if (!updatedUser) return;
      queryClient.setQueryData([QUERY_KEYS.USER, 'me'], updatedUser);
      toast({ title: 'ذخیره شد', description: 'اطلاعات حساب شما با موفقیت بروزرسانی شد.' });
    },
    onError: (error: unknown) => {
      if (error instanceof Error && error.message === 'FORM_VALIDATION') {
        toast({
          title: 'اطلاعات ناقص است',
          description: 'برای کاربر سطح ۲، تمام فیلدهای لازم باید معتبر باشند.',
          variant: 'destructive',
        });
        return;
      }
      const status = (error as { response?: { status?: number } })?.response?.status;
      const description =
        status === 409
          ? 'این کد ملی قبلا ثبت شده است.'
          : 'خطا در ذخیره اطلاعات. لطفا دوباره تلاش کنید.';
      toast({ title: 'خطا', description, variant: 'destructive' });
    },
  });

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      return unwrapUserResponse(await AuthService.updateMeAvatar(file));
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData([QUERY_KEYS.USER, 'me'], updatedUser);
      toast({ title: 'موفق', description: 'تصویر پروفایل بروزرسانی شد.' });
    },
    onError: () => {
      toast({
        title: 'خطا',
        description: 'آپلود تصویر انجام نشد. حداکثر حجم فایل 1MB است.',
        variant: 'destructive',
      });
    },
  });

  const deleteAvatarMutation = useMutation({
    mutationFn: async () => {
      return unwrapUserResponse(await AuthService.deleteMeAvatar());
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData([QUERY_KEYS.USER, 'me'], updatedUser);
      toast({ title: 'موفق', description: 'تصویر پروفایل حذف شد.' });
    },
    onError: () => {
      toast({
        title: 'خطا',
        description: 'حذف تصویر انجام نشد. لطفا دوباره تلاش کنید.',
        variant: 'destructive',
      });
    },
  });

  const handleAvatarSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    avatarMutation.mutate(file);
    event.target.value = '';
  };

  const avatarUrl = buildAvatarUrl(profile?.avatar ?? profile?.avatarPath);

  const emptyFieldsForLevel2 = useMemo(() => {
    const fields: string[] = [];
    if (!firstName.trim() || firstName.trim().length < 2) fields.push('نام');
    if (!lastName.trim() || lastName.trim().length < 2) fields.push('نام خانوادگی');
    if (!province.trim()) fields.push('استان');
    if (!city.trim()) fields.push('شهر');
    if (isCompany) {
      if (!companyName.trim() || companyName.trim().length < 2) fields.push('نام شرکت');
      if (!/^\d{11}$/.test(companyNationalId.trim())) fields.push('شناسه ملی شرکت');
      if (!jobRole.trim() || jobRole.trim().length < 2) fields.push('سمت سازمانی');
    }
    return fields;
  }, [firstName, lastName, province, city, isCompany, companyName, companyNationalId, jobRole]);

  const level2HelpContent = useMemo(() => {
    const base = 'برای سطح ۲ باید اطلاعات پروفایل کامل و معتبر باشد.';
    if (emptyFieldsForLevel2.length === 0) return `${base} همه فیلدها تکمیل شده است.`;
    const fieldsList = emptyFieldsForLevel2.join('، ');
    return `${base} فیلدهای زیر هنوز تکمیل نشده: ${fieldsList}`;
  }, [emptyFieldsForLevel2]);

  const helpContentMap: Record<(typeof verificationSteps)[number]['key'], string> = {
    LEVEL_1_LOGGED_IN:
      'سطح ۱ یعنی شماره موبایل شما تایید شده است. این سطح پایه ورود به حساب است و بدون آن امکان ادامه احراز وجود ندارد.',
    LEVEL_2_PROFILE_COMPLETED: level2HelpContent,
    LEVEL_3_DOCUMENTS_UPLOADED:
      'سطح ۳ با بارگذاری مدارک انجام می‌شود. این سطح برای افزایش اعتماد و دسترسی‌های پیشرفته‌تر در سامانه ضروری است.',
  };

  useEffect(() => {
    if (!helpStepKey) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-help-popover-root="true"]')) return;
      setHelpStepKey(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [helpStepKey]);

  return (
    <div className="space-y-4 pt-1 md:pt-2" dir="rtl">
      <section className="rounded-[14px] border border-border bg-gradient-to-b from-card to-secondary/25 p-4 shadow-[0_18px_36px_rgba(15,23,42,0.04)] md:p-6">
        <div className="mb-6 flex items-center gap-2 border-b border-border pb-4 text-base font-extrabold text-foreground">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <ImageIcon className="size-4" />
          </span>
          تصویر پروفایل
        </div>
        <div className="flex flex-col gap-5 md:flex-row md:flex-wrap md:items-center md:gap-6">
          <div className="relative">
            <button
              type="button"
              aria-label="انتخاب تصویر پروفایل"
              onClick={() => fileInputRef.current?.click()}
              className="group block rounded-full"
            >
              <div className="relative flex size-[86px] items-center justify-center overflow-hidden rounded-full border-2 border-border bg-secondary/50 transition group-hover:border-primary/50 group-hover:shadow-[0_0_0_4px_rgba(249,115,22,0.12)]">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="تصویر پروفایل" className="h-full w-full object-cover" />
                ) : (
                  <Shield className="size-8 text-muted-foreground" />
                )}
                <div className="absolute inset-0 hidden items-center justify-center bg-black/35 text-white group-hover:flex">
                  <span className="text-[11px] font-bold">تغییر تصویر</span>
                </div>
              </div>
            </button>
            <span className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground">
              <Camera className="size-3.5" />
            </span>
          </div>
          <div className="space-y-2">
            <h3 className="text-[15px] font-extrabold text-foreground">بارگذاری تصویر جدید</h3>
            <p className="text-xs font-medium text-muted-foreground">
              فرمت های مجاز: JPG, PNG. حداکثر حجم: 1 مگابایت
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                loading={avatarMutation.isPending}
                loadingText="در حال آپلود..."
              >
                انتخاب تصویر
              </Button>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => deleteAvatarMutation.mutate()}
                disabled={!avatarUrl}
                loading={deleteAvatarMutation.isPending}
                loadingText="در حال حذف..."
                className="text-destructive hover:text-destructive"
              >
                حذف تصویر
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={handleAvatarSelect}
            />
          </div>
          <div className="w-full min-w-0 flex-1 rounded-lg border border-border/80 bg-background/80 p-4 md:min-w-[280px]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-muted-foreground">سطح احراز هویت</p>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-extrabold text-primary">
                مرحله {currentVerificationIndex + 1} از {verificationSteps.length}
              </span>
            </div>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${verificationProgress}%` }}
              />
            </div>
            <div className="space-y-2">
              {verificationSteps.map((step, index) => {
                const completed = index <= currentVerificationIndex;
                const isCurrent = index === currentVerificationIndex;
                return (
                  <div
                    key={step.key}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-md border px-2.5 py-2',
                      completed
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : isCurrent
                          ? 'border-primary/40 bg-primary/10'
                          : 'border-border bg-card'
                    )}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      {completed ? (
                        <CheckCircle2 className="size-4 text-emerald-600" />
                      ) : (
                        <Circle className="size-4 text-muted-foreground" />
                      )}
                      <span
                        className={cn(
                          'text-xs font-bold',
                          completed
                            ? 'text-emerald-700'
                            : isCurrent
                              ? 'text-primary'
                              : 'text-foreground'
                        )}
                      >
                        {step.title}
                      </span>
                    </div>
                    {completed ? (
                      <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        تایید شد
                      </span>
                    ) : (
                      <div className="relative" data-help-popover-root="true">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setHelpStepKey(step.key)}
                        >
                          راهنما
                        </Button>
                        {helpStepKey === step.key ? (
                          <div className="absolute left-0 top-[calc(100%+8px)] z-40 w-72 rounded-lg border border-border bg-card p-3 shadow-[0_12px_28px_rgba(15,23,42,0.18)]">
                            <p className="text-xs font-bold text-foreground">{`راهنمای ${step.title}`}</p>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                              {helpContentMap[step.key]}
                            </p>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[14px] border border-border bg-gradient-to-b from-card to-secondary/25 p-4 shadow-[0_18px_36px_rgba(15,23,42,0.04)] md:p-6">
        <div className="mb-6 flex items-center gap-2 border-b border-border pb-4 text-base font-extrabold text-foreground">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Contact className="size-4" />
          </span>
          مشخصات پایه
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field label="نام" htmlFor="firstName" filledFromSaved={savedFilled.firstName}>
            <Input
              id="firstName"
              className={inputBase}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </Field>
          <Field label="نام خانوادگی" htmlFor="lastName" filledFromSaved={savedFilled.lastName}>
            <Input
              id="lastName"
              className={inputBase}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Field>
          <Field label="شماره موبایل" htmlFor="phone" filledFromSaved={savedFilled.phone}>
            <Input
              id="phone"
              className={cn(inputBase, 'bg-muted')}
              value={profile?.phone ?? ''}
              dir="ltr"
              disabled
            />
          </Field>
          <Field label="کد ملی" htmlFor="nationalCode" filledFromSaved={savedFilled.nationalCode}>
            <ValidatedInput
              id="nationalCode"
              className={inputBase}
              type="tel"
              dir="ltr"
              value={nationalCode}
              onChange={(e) => setNationalCode(e.target.value)}
              errorMessage={fieldValidation.nationalCodeError}
              maxLength={10}
            />
          </Field>
          <Field label="نوع کاربر" htmlFor="userType" filledFromSaved={savedFilled.userType}>
            <AppSelect
              id="userType"
              options={USER_TYPE_OPTIONS}
              value={selectedUserType}
              onChange={(option) => setUserType(option?.value ?? UserType.INDIVIDUAL)}
              placeholder="انتخاب نوع کاربر"
              compact
            />
          </Field>
          <Field
            label="سمت فعالیت در بازار"
            htmlFor="marketSide"
            filledFromSaved={savedFilled.marketSide}
          >
            <AppSelect
              id="marketSide"
              options={MARKET_SIDE_OPTIONS}
              value={selectedMarketSide}
              onChange={(option) => setMarketSide(option?.value ?? '')}
              placeholder="انتخاب سمت فعالیت (اختیاری)"
              isClearable
              compact
            />
          </Field>
          <div className="md:col-span-2">
            <ProvinceCitySelect
              province={province}
              city={city}
              onProvinceChange={(value) => {
                setProvince(value);
                setCity('');
              }}
              onCityChange={(value) => setCity(value)}
              required={false}
              idPrefix="account-profile"
              completionAccessory={savedFilled.provinceCity ? <SavedProfileCheck /> : undefined}
            />
          </div>
          {isCompany ? (
            <>
              <Field
                label="نام شرکت / فروشگاه"
                htmlFor="companyName"
                filledFromSaved={savedFilled.companyName}
              >
                <ValidatedInput
                  id="companyName"
                  className={inputBase}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  errorMessage={fieldValidation.companyNameError}
                />
              </Field>
              <Field
                label="شناسه ملی شرکت"
                htmlFor="companyNationalId"
                filledFromSaved={savedFilled.companyNationalId}
              >
                <ValidatedInput
                  id="companyNationalId"
                  className={inputBase}
                  value={companyNationalId}
                  onChange={(e) => setCompanyNationalId(e.target.value)}
                  dir="ltr"
                  errorMessage={fieldValidation.companyNationalIdError}
                />
              </Field>
              <Field
                label="سمت سازمانی"
                htmlFor="jobRole"
                className="md:col-span-2"
                filledFromSaved={savedFilled.jobRole}
              >
                <ValidatedInput
                  id="jobRole"
                  className={inputBase}
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  errorMessage={fieldValidation.roleError}
                />
              </Field>
              {isSellerOrBoth ? (
                <Field
                  label="دسته‌بندی‌های کسب‌وکار"
                  htmlFor="businessCategoryIds"
                  className="md:col-span-2"
                  hideFilledIndicator
                >
                  <BusinessCategoryMultiSelect
                    value={businessCategoryIds}
                    onChange={setBusinessCategoryIds}
                    selectionHints={businessCategoryLabelHints}
                    errorMessage={fieldValidation.businessCategoryIdsError}
                  />
                </Field>
              ) : null}
            </>
          ) : null}
          <Field
            label="معرفی کوتاه / توضیحات (اختیاری)"
            htmlFor="account-description"
            className="md:col-span-2"
            filledFromSaved={savedFilled.description}
            indicatorAlign="start"
          >
            <Textarea
              id="account-description"
              className={cn(inputBase, 'min-h-[120px] resize-y py-2.5')}
              placeholder="درباره فعالیت، خدمات یا تجربه خود بنویسید؛ در پروفایل عمومی نمایش داده می‌شود."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={4000}
            />
            <p className="text-[11px] font-medium text-muted-foreground">
              این فیلد برای احراز سطح ۲ الزامی نیست.
            </p>
          </Field>
        </div>
        <div className="mt-6 flex items-center justify-end border-t border-border pt-4">
          <Button
            type="button"
            onClick={() => saveMutation.mutate()}
            loading={saveMutation.isPending || isLoading}
            loadingText="در حال ذخیره..."
            leftIcon={<Save className="size-4" />}
            className="h-11 w-full px-6 text-sm font-extrabold md:w-auto"
            disabled={shouldValidateAllFieldsOnEdit && !fieldValidation.isLevelTwoFormValid}
          >
            ذخیره تغییرات
          </Button>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  className,
  children,
  filledFromSaved = false,
  hideFilledIndicator = false,
  indicatorAlign = 'center',
}: {
  label: string;
  htmlFor?: string;
  className?: string;
  filledFromSaved?: boolean;
  /** برای مولتی‌سلکت؛ تیک جدا نشود با دکمه‌های حذف تگ‌ها */
  hideFilledIndicator?: boolean;
  indicatorAlign?: 'center' | 'start';
  children: React.ReactNode;
}) {
  const showIndicator = filledFromSaved && !hideFilledIndicator;
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={htmlFor} className={labelBase}>
        {label}
      </label>
      <div
        className={cn(
          'flex min-w-0 gap-2',
          indicatorAlign === 'start' ? 'items-start' : 'items-center'
        )}
      >
        <div className="min-w-0 flex-1">{children}</div>
        {showIndicator ? (
          <SavedProfileCheck className={indicatorAlign === 'start' ? 'mt-3' : undefined} />
        ) : null}
      </div>
    </div>
  );
}
