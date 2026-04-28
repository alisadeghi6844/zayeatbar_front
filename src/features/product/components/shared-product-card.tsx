import { ROUTES } from '@/constants';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Card } from '@/ui/card';
import { Car, Clock4, Hash, Plane, ShieldCheck, ShoppingCart, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export type SharedProductBadgeTone = 'primary' | 'danger' | 'success' | 'secondary';

export type SharedProductCardItem = {
  id: string;
  title: string;
  imageSrc: string;
  badges: Array<{ label: string; tone: SharedProductBadgeTone }>;
  partNo?: string;
  compatible?: string;
  delivery?: string;
  deliveryTone?: 'warning' | 'success';
  original?: boolean;
  priceLabel: string;
  priceValue: string;
  actions?: {
    primary?: string;
    secondary?: string;
  };
};

interface SharedProductCardProps {
  item: SharedProductCardItem;
  imageHeightClassName?: string;
  compact?: boolean;
}

function badgeToneClasses(tone: SharedProductBadgeTone) {
  return {
    primary: 'bg-violet-100 text-violet-700 border border-violet-200',
    danger: 'bg-rose-100 text-rose-700 border border-rose-200',
    success: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    secondary: 'bg-teal-100 text-teal-700 border border-teal-200',
  }[tone];
}

export function SharedProductCard({
  item,
  imageHeightClassName = 'h-[200px]',
  compact = false,
}: SharedProductCardProps) {
  const productHref = ROUTES.PRODUCT_DETAIL(item.id);
  const primaryAction = item.actions?.primary ?? 'افزودن به سبد';
  const secondaryAction = item.actions?.secondary ?? 'جزئیات';

  return (
    <Card className="relative overflow-hidden border-border/90 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-all">
      <Link
        href={productHref}
        aria-label={`مشاهده جزئیات محصول ${item.title}`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      />
      <div className={`relative ${imageHeightClassName} bg-muted p-4`}>
        <Image src={item.imageSrc} alt={item.title} fill className="object-cover rounded-md" />
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {item.badges.map((badge) => (
            <Badge
              key={badge.label}
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${badgeToneClasses(badge.tone)}`}
            >
              {badge.tone === 'primary' && <Plane className="h-3 w-3 ml-1" />}
              {badge.tone === 'success' && <Zap className="h-3 w-3 ml-1" />}
              {badge.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className={`relative z-20 p-5 flex flex-col h-full ${compact ? 'space-y-3' : ''}`}>
        <h3
          className={`${compact ? 'text-base leading-7' : 'text-[15px] leading-6'} font-extrabold line-clamp-2`}
        >
          {item.title}
        </h3>

        {(item.partNo || item.compatible || item.delivery || item.original) && (
          <div className="mt-3 space-y-1.5 min-h-[48px]">
            {item.partNo && (
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Hash className="h-3.5 w-3.5" /> شماره فنی:{' '}
                <strong className="text-foreground">{item.partNo}</strong>
              </div>
            )}
            {item.compatible && (
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Car className="h-3.5 w-3.5" /> سازگار با:{' '}
                <strong className="text-foreground">{item.compatible}</strong>
              </div>
            )}
            {item.delivery && (
              <div
                className={`text-xs flex items-center gap-2 ${
                  item.deliveryTone === 'warning' ? 'text-amber-600' : 'text-green-600'
                }`}
              >
                <Clock4 className="h-3.5 w-3.5" /> زمان تحویل:{' '}
                <strong className="text-foreground">{item.delivery}</strong>
              </div>
            )}
            <div className="text-xs text-green-600 flex items-center gap-2">
              <ShieldCheck className={`h-3.5 w-3.5 ${item.original ? '' : 'opacity-0'}`} />
              <span className={item.original ? '' : 'opacity-0'}>اورجینال</span>
            </div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t">
          <div className="text-xs text-muted-foreground">{item.priceLabel}</div>
          <div className={`${compact ? 'text-xl' : 'text-lg'} font-extrabold text-primary mt-0.5`}>
            {item.priceValue}
          </div>
          <div className="mt-4 flex gap-2">
            <Button className="flex-[2] h-10 text-xs">
              <ShoppingCart className="h-4 w-4" />
              {primaryAction}
            </Button>
            <Button variant="outline" asChild className="flex-1 h-10 text-xs">
              <Link href={productHref}>{secondaryAction}</Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
