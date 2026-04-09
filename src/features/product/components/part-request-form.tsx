import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { FileText } from 'lucide-react';

interface PartRequestFormProps {
  title?: string;
  initialPartName?: string;
  submitText?: string;
  className?: string;
}

export function PartRequestForm({
  title = 'ثبت درخواست تامین قطعه (سریع)',
  initialPartName,
  submitText = 'ارسال درخواست استعلام',
  className = '',
}: PartRequestFormProps) {
  return (
    <div
      className={`rounded-2xl bg-primary/5 border border-primary/10 p-6 text-right ${className}`}
    >
      <h3 className="text-lg font-extrabold text-primary inline-flex items-center gap-2">
        <FileText className="h-5 w-5" />
        {title}
      </h3>
      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        <div className="space-y-2">
          <label htmlFor="sharedRequestPartName" className="text-xs font-semibold">
            نام قطعه
          </label>
          <Input
            id="sharedRequestPartName"
            readOnly={Boolean(initialPartName)}
            defaultValue={initialPartName}
            placeholder="مثلا: چراغ جلو BMW X5"
            className="h-11 bg-white/60 border-border"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="sharedRequestCarModelYear" className="text-xs font-semibold">
            مدل دقیق خودرو / سال ساخت
          </label>
          <Input
            id="sharedRequestCarModelYear"
            placeholder="مثلاً: 2021 xDrive45e"
            className="h-11"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="sharedRequestPhone" className="text-xs font-semibold">
            شماره تماس (برای اعلام قیمت)
          </label>
          <Input id="sharedRequestPhone" placeholder="09123456789" className="h-11" />
        </div>
      </div>
      <Button className="w-full h-12 mt-5 text-base">{submitText}</Button>
    </div>
  );
}
