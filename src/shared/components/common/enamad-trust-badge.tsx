import { cn } from '@/utils';
import type { ImgHTMLAttributes } from 'react';

const ENAMAD_ID = '727221';
const ENAMAD_CODE = 'HYsKn03k9YCjFQkKWHVw91xbrTkChGZA';
const ENAMAD_TRUST_URL = `https://trustseal.enamad.ir/?id=${ENAMAD_ID}&Code=${ENAMAD_CODE}`;
const ENAMAD_LOGO_URL = `https://trustseal.enamad.ir/logo.aspx?id=${ENAMAD_ID}&Code=${ENAMAD_CODE}`;

type EnamadTrustBadgeProps = {
  className?: string;
  imageClassName?: string;
};

export function EnamadTrustBadge({ className, imageClassName }: EnamadTrustBadgeProps) {
  const imgProps = {
    referrerPolicy: 'origin' as const,
    src: ENAMAD_LOGO_URL,
    alt: 'نماد اعتماد الکترونیکی e-namad',
    style: { cursor: 'pointer' },
    code: ENAMAD_CODE,
    className: cn('h-auto w-auto max-w-full', imageClassName),
    decoding: 'async' as const,
  } satisfies ImgHTMLAttributes<HTMLImageElement> & { code?: string };

  return (
    <a
      href={ENAMAD_TRUST_URL}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="origin"
      className={cn('inline-block', className)}
    >
      <img {...imgProps} alt="نماد اعتماد الکترونیکی e-namad" />
    </a>
  );
}
