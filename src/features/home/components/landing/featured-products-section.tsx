'use client';

import { Container } from '@/components/layout';
import {
  SharedProductCard,
  type SharedProductCardItem,
} from '@/features/product/components/shared-product-card';
import { Button } from '@/ui/button';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export type FeaturedProduct = SharedProductCardItem;

interface FeaturedProductsSectionProps {
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
  products: FeaturedProduct[];
}

export function FeaturedProductsSection({
  title = 'قطعات خاص و کمیاب',
  subtitle = 'موجود در انبار یا در حال تامین از خارج کشور',
  viewAllHref = '/products',
  products,
}: FeaturedProductsSectionProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    direction: 'rtl',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="w-full bg-white py-20">
      <Container size="full" className="max-w-[1440px] px-6 lg:px-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-right">
            <h2 className="text-3xl sm:text-4xl font-extrabold">{title}</h2>
            <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button variant="outline" asChild>
              <Link href={viewAllHref}>مشاهده همه قطعات</Link>
            </Button>
          </div>
        </div>

        <div className="relative mt-12">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="اسلاید قبلی"
            className="absolute right-0 top-1/2 z-20 -translate-y-1/2 translate-x-[130%] bg-white shadow-md hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="اسلاید بعدی"
            className="absolute left-0 top-1/2 z-20 -translate-y-1/2 -translate-x-[130%] bg-white shadow-md hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="overflow-hidden" ref={emblaRef}>
          <div className="-mr-4 flex">
            {products.map((p) => (
              <div
                key={p.id}
                className="min-w-0 shrink-0 grow-0 basis-full pr-4 sm:basis-1/2 xl:basis-1/4"
              >
                <SharedProductCard item={p} imageHeightClassName="h-[240px]" compact />
              </div>
            ))}
          </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
