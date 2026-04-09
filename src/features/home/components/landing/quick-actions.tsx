import { Card } from '@/ui/card';
import { PlaneTakeoff, Search, Wrench } from 'lucide-react';

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
      <Card className="p-8 text-center cursor-pointer transition-transform hover:-translate-y-0.5">
        <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-primary/10 text-primary">
          <Search className="h-8 w-8" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold">جستجوی قطعه</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          جستجو در میان هزاران قطعه موجود در انبار ایران
        </p>
      </Card>

      <Card className="p-8 text-center cursor-pointer transition-transform hover:-translate-y-0.5">
        <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-secondary/10 text-secondary">
          <PlaneTakeoff className="h-8 w-8" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold">ثبت درخواست قطعه</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          تامین قطعات کمیاب از امارات و آلمان در سریع‌ترین زمان
        </p>
      </Card>

      <Card className="p-8 text-center cursor-pointer transition-transform hover:-translate-y-0.5">
        <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-foreground/5 text-foreground">
          <Wrench className="h-8 w-8" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-bold">خدمات خودرو در محل</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          نصب قطعه و سرویس دوره‌ای توسط متخصصین در محل شما
        </p>
      </Card>
    </div>
  );
}
