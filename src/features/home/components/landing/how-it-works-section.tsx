import { ShoppingBag, Store } from 'lucide-react';
import type { ReactNode } from 'react';

interface Step {
  title: string;
  description: string;
}

interface PanelProps {
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  steps: Step[];
}

const SELLER_STEPS: Step[] = [
  {
    title: 'ثبت آگهی فروش',
    description: 'مشخصات کالا یا مواد بازیافتی خود را به صورت رایگان در سیستم ثبت کنید.',
  },
  {
    title: 'دریافت تماس و پیشنهاد',
    description:
      'خریداران مرتبط از طریق پلتفرم با شما ارتباط گرفته و پیشنهادات خود را ارسال می‌کنند.',
  },
  {
    title: 'انجام معامله مستقیم',
    description: 'بدون دخالت واسطه‌ها، مستقیماً با خریدار به توافق رسیده و معامله را نهایی کنید.',
  },
];

const BUYER_STEPS: Step[] = [
  {
    title: 'جستجو یا ثبت درخواست خرید',
    description: 'کالای مورد نیاز را جستجو کنید یا در صورت عدم یافتن، درخواست خرید (RFQ) ثبت کنید.',
  },
  {
    title: 'ارتباط با فروشنده تایید شده',
    description: 'رزومه و اعتبار فروشنده را بررسی کرده و برای مذاکره مستقیم با او تماس بگیرید.',
  },
  {
    title: 'خرید بی‌واسطه',
    description:
      'کالا را با بهترین قیمت و شرایط توافق شده، به صورت مستقیم از تامین‌کننده خریداری کنید.',
  },
];

const PERSIAN_NUMS = ['۱', '۲', '۳', '۴', '۵'];

function HowItWorksPanel({ icon, iconBg, iconColor, title, steps }: PanelProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-10 max-sm:rounded-md max-sm:p-4">
      <div className="mb-8 flex items-center gap-4 border-b border-muted pb-4 max-sm:mb-4 max-sm:gap-2.5 max-sm:pb-2.5">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg} ${iconColor} max-sm:h-8 max-sm:w-8 max-sm:rounded-md`}
        >
          {icon}
        </div>
        <h3 className="text-xl font-bold text-foreground max-sm:text-[15px]">{title}</h3>
      </div>

      <div className="flex flex-col gap-6 max-sm:gap-3.5">
        {steps.map((step, i) => (
          <div key={step.title} className="flex items-start gap-4 max-sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-foreground max-sm:h-6 max-sm:w-6 max-sm:text-[11px]">
              {PERSIAN_NUMS[i]}
            </div>
            <div>
              <h4 className="mb-1 text-base font-semibold text-foreground max-sm:mb-0.5 max-sm:text-[13px]">
                {step.title}
              </h4>
              <p className="text-sm text-muted-foreground max-sm:text-[11px] max-sm:leading-5">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section className="bg-background py-12 max-sm:py-6">
      <div className="mx-auto w-full max-w-[1280px] px-6 max-sm:px-3">
        <div className="text-center">
          <h2 className="mb-4 text-3xl font-extrabold text-foreground max-sm:mb-2 max-sm:text-[19px]">
            روند انجام معاملات در پلتفرم
          </h2>
          <p className="mx-auto max-w-[600px] text-base text-muted-foreground max-sm:text-[12px]">
            مراحل ساده، سریع و امن برای خریداران و فروشندگان صنعتی
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 max-sm:mt-5 max-sm:gap-3 lg:grid-cols-2">
          <HowItWorksPanel
            icon={<Store className="h-6 w-6" />}
            iconBg="bg-orange-50"
            iconColor="text-primary"
            title="برای فروشندگان و تامین‌کنندگان"
            steps={SELLER_STEPS}
          />
          <HowItWorksPanel
            icon={<ShoppingBag className="h-6 w-6" />}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-500"
            title="برای خریداران و مصرف‌کنندگان"
            steps={BUYER_STEPS}
          />
        </div>
      </div>
    </section>
  );
}
