'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type PriceRow = {
  key: string;
  productName: string;
  wholesaleMin: number | null;
  wholesaleMax: number | null;
  retailMin: number | null;
  retailMax: number | null;
};

type ScrapPricesTableProps = {
  rows: PriceRow[];
};

const MOBILE_ROWS_VISIBLE = 8;
const AUTO_SCROLL_INTERVAL_MS = 3000;
const LG_MEDIA_QUERY = '(max-width: 1023px)';

function formatPriceValue(value: number): string {
  return Math.round(value).toLocaleString('fa-IR');
}

function PriceRangeCell({ min, max }: { min: number | null; max: number | null }) {
  const minValue = min === null ? 0 : Math.round(min);
  const maxValue = max === null ? 0 : Math.round(max);
  const hasMin = minValue > 0;
  const hasMax = maxValue > 0;

  if (!hasMin && !hasMax) {
    return <span className="text-xs text-muted-foreground max-sm:text-[10px]">نامشخص</span>;
  }

  if (!hasMin && hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px]">
        {formatPriceValue(maxValue)} تومان
      </span>
    );

  if (hasMin && !hasMax)
    return (
      <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px]">
        {formatPriceValue(minValue)} تومان
      </span>
    );

  return (
    <span className="inline-flex rounded-md bg-orange-500/10 px-2 py-1 text-[13px] font-semibold text-foreground max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[10px]">
      {formatPriceValue(minValue)} تا {formatPriceValue(maxValue)} تومان
    </span>
  );
}

export function ScrapPricesTable({ rows }: ScrapPricesTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [mobileHeight, setMobileHeight] = useState<number | null>(null);

  const shouldAutoScroll = useMemo(
    () => isMobileOrTablet && rows.length > MOBILE_ROWS_VISIBLE,
    [isMobileOrTablet, rows.length]
  );

  useEffect(() => {
    const media = window.matchMedia(LG_MEDIA_QUERY);
    const onMediaChange = (event: MediaQueryListEvent) => {
      setIsMobileOrTablet(event.matches);
    };

    setIsMobileOrTablet(media.matches);
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isMobileOrTablet) {
      setMobileHeight(null);
      return;
    }

    const firstRow = container.querySelector('tbody tr') as HTMLTableRowElement | null;
    const tableHead = container.querySelector('thead') as HTMLTableSectionElement | null;
    if (!firstRow || !tableHead) return;

    const nextHeight = tableHead.offsetHeight + firstRow.offsetHeight * MOBILE_ROWS_VISIBLE;
    setMobileHeight(nextHeight);
  }, [isMobileOrTablet]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!shouldAutoScroll) {
      container.scrollTop = 0;
      return;
    }

    const interval = window.setInterval(() => {
      const firstRow = container.querySelector('tbody tr') as HTMLTableRowElement | null;
      if (!firstRow) return;

      const rowHeight = firstRow.offsetHeight;
      if (rowHeight === 0) return;

      const maxScrollTop = container.scrollHeight - container.clientHeight;
      const nextScrollTop = container.scrollTop + rowHeight;
      const targetScrollTop = nextScrollTop >= maxScrollTop ? 0 : nextScrollTop;
      container.scrollTo({
        top: targetScrollTop,
        behavior: 'smooth',
      });
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [shouldAutoScroll]);

  return (
    <div
      ref={containerRef}
      className="h-[60vh] overflow-x-auto overflow-y-auto bg-card [scrollbar-width:thin] [scrollbar-color:hsl(var(--muted-foreground)/0.35)_transparent] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/35 [&::-webkit-scrollbar-track]:bg-transparent lg:overflow-y-auto max-lg:overflow-y-hidden max-lg:scroll-smooth max-sm:h-[52vh]"
      style={isMobileOrTablet && mobileHeight ? { height: `${mobileHeight}px` } : undefined}
    >
      <table className="w-full min-w-[340px] text-right max-sm:min-w-[300px]">
        <thead className="sticky top-0 z-10 border-b border-border/60 bg-secondary/55 text-[13px] text-muted-foreground backdrop-blur max-sm:text-[11px]">
          <tr>
            <th className="px-3 py-2.5 font-bold max-sm:px-2 max-sm:py-2">نام محصول</th>
            <th className="px-3 py-2.5 font-bold max-sm:px-2 max-sm:py-2">عمده</th>
            <th className="px-3 py-2.5 font-bold max-sm:px-2 max-sm:py-2">خرده</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className="border-t border-border/70 even:bg-secondary/15 hover:bg-orange-500/5"
            >
              <td className="px-3 py-3 text-[14px] font-bold leading-6 text-orange-600 max-sm:px-2 max-sm:py-2 max-sm:text-[12px] max-sm:leading-5">
                {row.productName}
              </td>
              <td className="px-3 py-3 text-[13px] text-foreground max-sm:px-2 max-sm:py-2 max-sm:text-[11px]">
                <PriceRangeCell min={row.wholesaleMin} max={row.wholesaleMax} />
              </td>
              <td className="px-3 py-3 text-[13px] text-foreground max-sm:px-2 max-sm:py-2 max-sm:text-[11px]">
                <PriceRangeCell min={row.retailMin} max={row.retailMax} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
