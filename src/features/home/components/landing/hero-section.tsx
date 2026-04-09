import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { cn } from '@/utils';
import { FilePlus2, Search } from 'lucide-react';
import Image from 'next/image';

interface HeroSectionProps {
  imageSrc: string;
}

export function HeroSection({ imageSrc }: HeroSectionProps) {
  return (
    <header className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] h-[520px] sm:h-[640px] mt-8">
      <Image
        src={imageSrc}
        alt="Luxury Cars"
        fill
        priority
        className="object-cover"
        sizes="(max-width: 1440px) 100vw, 1440px"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/85" />

      <div className="relative z-10 flex h-full items-center justify-center text-center px-6">
        <div className="w-full max-w-3xl text-white">
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-tight">
            تامین قطعات خودروهای خاص، لوکس و کمیاب
          </h1>
          <p className="mt-6 text-base sm:text-lg lg:text-xl text-white/90">
            اگر قطعه مورد نظر را پیدا نمی‌کنید، ما از خارج کشور برای شما تامین می‌کنیم
          </p>

          <div className="mx-auto mt-10 w-full max-w-[700px] rounded-2xl bg-white p-3 shadow-[0_20px_40px_rgba(0,0,0,0.2)]">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                <Input
                  placeholder="مثلا: چراغ جلو BMW X5 یا VIN خودرو"
                  className={cn(
                    'h-12 border-0 bg-transparent px-0 text-base shadow-none focus-visible:border-0 focus-visible:ring-0 focus-visible:ring-offset-0'
                  )}
                />
              </div>
              <Button className="h-12 px-8 text-base rounded-xl">جستجوی قطعه</Button>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center">
            <Button variant="secondary" className="h-12 px-7 text-base rounded-xl gap-2">
              <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              ثبت درخواست قطعه
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
