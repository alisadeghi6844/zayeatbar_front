import { Activity, CheckCircle, MessageSquare } from 'lucide-react';

const STATS = [
  { number: '+۱۵,۰۰۰', label: 'کاربر فعال سازمانی و صنعتی' },
  { number: '+۴,۵۰۰', label: 'آگهی و درخواست فعال' },
  { number: 'کمتر از ۲', label: 'ساعت میانگین پاسخ‌گویی' },
];

const BADGES = [
  { icon: CheckCircle, label: 'تامین‌کنندگان تایید شده', color: 'text-green-400' },
  { icon: Activity, label: 'بازار فعال و پویا', color: 'text-blue-400' },
  { icon: MessageSquare, label: 'پشتیبانی و پاسخ‌گویی سریع', color: 'text-pink-400' },
];

export function TrustSection() {
  return (
    <section className="bg-secondary-foreground py-20 text-white max-md:py-12 max-sm:py-7">
      <div className="mx-auto w-full max-w-[1280px] px-6 max-md:px-4 max-sm:px-3">
        <div className="text-center">
          <h2 className="mb-4 text-3xl font-extrabold max-md:text-[24px] max-sm:mb-2 max-sm:text-[19px]">
            پلتفرمی که صنایع به آن اعتماد دارند
          </h2>
          <p className="mx-auto max-w-[600px] text-base text-slate-400 max-md:text-[14px] max-sm:text-[12px]">
            تضمین امنیت، سرعت و شفافیت در تمامی معاملات صنعتی B2B
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 text-center max-md:mt-8 max-md:grid-cols-2 max-md:gap-5 max-sm:mt-5 max-sm:grid-cols-1 max-sm:gap-3 lg:grid-cols-3">
          {STATS.map(({ number, label }) => (
            <div
              key={label}
              className="rounded-xl bg-white/5 px-4 py-3 max-sm:rounded-lg max-sm:px-3 max-sm:py-2.5"
            >
              <div className="mb-2 text-5xl font-extrabold text-primary max-md:text-[38px] max-sm:mb-1 max-sm:text-[28px]">
                {number}
              </div>
              <div className="text-base text-slate-400 max-md:text-[13px] max-sm:text-[11px]">
                {label}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-4 max-md:mt-7 max-md:gap-3 max-sm:mt-4 max-sm:gap-2">
          {BADGES.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-4 py-2 text-sm font-medium max-md:text-[12px] max-sm:gap-1.5 max-sm:px-2.5 max-sm:py-1 max-sm:text-[10px]"
            >
              <Icon className={`h-[18px] w-[18px] max-sm:h-[14px] max-sm:w-[14px] ${color}`} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
