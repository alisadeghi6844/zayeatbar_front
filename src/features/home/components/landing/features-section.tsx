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
    <section className="py-12 bg-background">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <h2 className="text-[28px] font-extrabold text-foreground text-right mb-12">
          ابزارهای هوشمند تجارت صنعتی
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="p-8 bg-card border border-border rounded-lg text-right">
              <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center mb-6 text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-3">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
