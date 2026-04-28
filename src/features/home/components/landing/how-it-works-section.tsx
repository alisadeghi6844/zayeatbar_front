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
    <div className="bg-card border border-border rounded-lg p-10">
      <div className="flex items-center gap-4 mb-8 pb-4 border-b border-muted">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
      </div>

      <div className="flex flex-col gap-6">
        {steps.map((step, i) => (
          <div key={step.title} className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-muted text-foreground flex items-center justify-center text-sm font-bold shrink-0">
              {PERSIAN_NUMS[i]}
            </div>
            <div>
              <h4 className="text-base font-semibold text-foreground mb-1">{step.title}</h4>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section className="py-12 bg-background">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-foreground mb-4">
            روند انجام معاملات در پلتفرم
          </h2>
          <p className="text-base text-muted-foreground max-w-[600px] mx-auto">
            مراحل ساده، سریع و امن برای خریداران و فروشندگان صنعتی
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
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
