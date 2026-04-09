import { PartRequestForm } from '@/features/product/components/part-request-form';
import { Calculator, SearchCheck, ShieldCheck } from 'lucide-react';

export function RequestPartSection() {
  return (
    <section id="request" className="py-28">
      <div className="relative overflow-hidden rounded-[40px] bg-primary text-primary-foreground p-8 sm:p-14 lg:p-20">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[size:32px_32px]" />

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold">قطعه مورد نظرت را پیدا نکردی؟</h2>
            <p className="mt-6 text-base sm:text-lg text-white/80 leading-8">
              درخواستت را ثبت کن، ما از طریق شبکه‌ی تامین‌کنندگان معتبرمان در امارات، آلمان و سایر
              کشورها، قطعه را با ضمانت اصالت برایت تامین می‌کنیم.
            </p>

            <div className="mt-10 space-y-5 text-base font-semibold">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                  <SearchCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                بررسی و استعلام قیمت در کمتر از ۲ ساعت
              </div>
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                  <Calculator className="h-6 w-6" aria-hidden="true" />
                </span>
                اعلام قیمت تمام شده و شفاف (بدون هزینه پنهان)
              </div>
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                تضمین ۱۰۰٪ اصالت کالا و سلامت فیزیکی
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7 sm:p-10 text-foreground shadow-[0_24px_48px_rgba(0,0,0,0.2)]">
            <PartRequestForm
              title="فرم ثبت درخواست سریع"
              submitText="ثبت درخواست قطعه"
              className="bg-transparent border-0 p-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
