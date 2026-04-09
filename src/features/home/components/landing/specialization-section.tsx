import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

export type SpecializationItem = {
  title: string;
  imageSrc: string;
};

interface SpecializationSectionProps {
  title?: string;
  subtitle?: string;
  items: SpecializationItem[];
}

export function SpecializationSection({
  title = 'تخصص ما در تامین قطعات',
  subtitle = 'پوشش کامل قطعات برای انواع خودروهای خاص در ایران',
  items,
}: SpecializationSectionProps) {
  return (
    <section className="py-20">
      <div className="text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold">{title}</h2>
        <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
          {subtitle}
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <div
            key={item.title}
            className="group relative h-[280px] overflow-hidden rounded-3xl cursor-pointer"
          >
            <Image
              src={item.imageSrc}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 1024px) 50vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 flex items-center justify-between text-white">
              <span className="text-lg font-bold">{item.title}</span>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
