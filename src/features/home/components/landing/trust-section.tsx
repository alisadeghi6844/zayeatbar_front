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
    <section className="bg-secondary-foreground text-white py-20">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold mb-4">پلتفرمی که صنایع به آن اعتماد دارند</h2>
          <p className="text-base text-slate-400 max-w-[600px] mx-auto">
            تضمین امنیت، سرعت و شفافیت در تمامی معاملات صنعتی B2B
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center mt-12">
          {STATS.map(({ number, label }) => (
            <div key={label}>
              <div className="text-5xl font-extrabold text-primary mb-2">{number}</div>
              <div className="text-base text-slate-400">{label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-12">
          {BADGES.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap"
            >
              <Icon className={`h-[18px] w-[18px] ${color}`} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
