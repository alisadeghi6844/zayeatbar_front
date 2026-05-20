import { cn } from '@/utils';
import type { SVGProps } from 'react';
import { RubikaIcon } from './icons/rubika-icon';

const RUBIKA_GROUP_URL = 'https://rubika.ir/joing/BAGJHCAIE0TERAZVBPSGFTADQVEYWQLS';

type SocialIconProps = SVGProps<SVGSVGElement>;

function TelegramIcon({ className, ...props }: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <title>تلگرام</title>
      <path d="M9.78 15.28 9.5 19.3c.43 0 .62-.18.84-.4l2.02-1.94 4.19 3.07c.77.42 1.32.2 1.52-.7l2.76-12.95h.01c.31-1.44-.52-2-1.43-1.65L3.16 9.78c-1.39.54-1.37 1.32-.25 1.66l4.86 1.52 11.28-7.11c.53-.33 1.01-.15.61.18" />
    </svg>
  );
}

function InstagramIcon({ className, ...props }: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <title>اینستاگرام</title>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

const socialItems = [
  {
    id: 'rubika',
    label: 'روبیکا',
    href: RUBIKA_GROUP_URL,
    Icon: RubikaIcon,
    iconClassName: 'h-[22px] w-[22px]',
  },
  { id: 'telegram', label: 'تلگرام', href: '', Icon: TelegramIcon, iconClassName: 'h-5 w-5' },
  { id: 'instagram', label: 'اینستاگرام', href: '', Icon: InstagramIcon, iconClassName: 'h-5 w-5' },
] as const;

const iconButtonClassName =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/40 text-foreground transition-colors hover:bg-accent hover:text-primary';

type FooterSocialLinksProps = {
  className?: string;
};

export function FooterSocialLinks({ className }: FooterSocialLinksProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      {socialItems.map(({ id, label, href, Icon, iconClassName }) => {
        const icon = <Icon className={iconClassName} />;

        if (href) {
          return (
            <a
              key={id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={iconButtonClassName}
            >
              {icon}
            </a>
          );
        }

        return (
          <span
            key={id}
            aria-label={`${label} (به‌زودی)`}
            aria-disabled="true"
            className={cn(
              iconButtonClassName,
              'cursor-not-allowed opacity-45 hover:bg-muted/40 hover:text-foreground'
            )}
          >
            {icon}
          </span>
        );
      })}
    </div>
  );
}
