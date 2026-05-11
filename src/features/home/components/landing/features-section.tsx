import { GitCompare, SlidersHorizontal, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: Users,
    title: 'مدیریت مشتریان (CRM داخلی)',
    description:
      'امکان ثبت اطلاعات تماس خریداران، پیگیری مذاکرات و مدیریت پیش‌فاکتورها به صورت یکپارچه در پنل کاربری.',
  },
  {
    icon: GitCompare,
    title: 'سیستم تطبیق هوشمند (Matchmaking)',
    description:
      'پیشنهاد خودکار خریداران به فروشندگان و برعکس، بر اساس حوزه فعالیت و موقعیت مکانی برای تسریع معاملات.',
  },
  {
    icon: SlidersHorizontal,
    title: 'جستجوی پیشرفته و فیلترهای تخصصی',
    description:
      'یافتن دقیق کالای مورد نظر با استفاده از فیلترهای تخصصی صنعتی مانند گرید مواد، ظرفیت ماشین‌آلات و تناژ.',
  },
];

export function FeaturesSection() {
  return (
    <section className="bg-background py-8 max-sm:py-5 md:py-12">
      <div className="mx-auto w-full max-w-[1280px] px-6 max-sm:px-3">
        <h2 className="mb-12 text-right text-[28px] font-extrabold text-foreground max-sm:mb-4 max-sm:text-[18px]">
          ابزارهای هوشمند تجارت صنعتی
        </h2>

        <div className="grid grid-cols-1 gap-8 max-sm:gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-card p-8 text-right max-sm:rounded-md max-sm:p-3"
            >
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-primary max-sm:mb-3 max-sm:h-8 max-sm:w-8 max-sm:rounded-md">
                <Icon className="h-6 w-6 max-sm:h-4 max-sm:w-4" />
              </div>
              <h3 className="mb-3 text-lg font-bold text-foreground max-sm:mb-1.5 max-sm:text-[13px]">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground max-sm:text-[11px] max-sm:leading-5">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
