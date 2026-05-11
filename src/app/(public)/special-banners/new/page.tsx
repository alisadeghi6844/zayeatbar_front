'use client';

import { LoginModal } from '@/features/auth/components/login-modal';
import { SpecialBannerRequestForm } from '@/features/special-banners/components/special-banner-request-form';
import { ROUTES } from '@/shared/constants';
import { useAuthStore } from '@/store';
import { Button } from '@/ui/button';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SpecialBannersNewPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  return (
    <>
      {isAuthenticated ? (
        <SpecialBannerRequestForm />
      ) : (
        <div className="mx-auto w-full max-w-[640px] px-4 py-10 sm:px-6 sm:py-14" dir="rtl">
          <div className="rounded-2xl border border-border bg-card p-6">
            <p className="text-base font-extrabold text-foreground">برای ثبت بنر ویژه وارد شوید</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              پس از ورود، فرم ثبت درخواست بنر برای شما نمایش داده می‌شود.
            </p>
            <Button className="mt-5 h-11 px-6" onClick={() => setLoginModalOpen(true)}>
              ورود و ثبت بنر ویژه
            </Button>
          </div>
        </div>
      )}
      <LoginModal
        open={loginModalOpen}
        onOpenChange={setLoginModalOpen}
        onAuthenticated={() => {
          router.replace(ROUTES.SPECIAL_BANNERS_NEW);
          router.refresh();
        }}
      />
    </>
  );
}
