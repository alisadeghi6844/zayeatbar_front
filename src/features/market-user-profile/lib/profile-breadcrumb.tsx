import { ROUTES } from '@/constants';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

type ProfilePageBreadcrumbsProps = {
  displayName: string;
};

/** فقط مسیر کوتاه: خانه › نام همین کاربر */
export function ProfilePageBreadcrumbs({ displayName }: ProfilePageBreadcrumbsProps) {
  return (
    <nav
      aria-label="مسیر دسترسی"
      className="text-muted-foreground mb-8 flex flex-wrap items-center gap-2 pb-2 text-[13px] sm:mb-10"
    >
      <Link href={ROUTES.HOME} className="hover:text-foreground transition-colors">
        خانه
      </Link>
      <ChevronLeft className="size-3.5 shrink-0 opacity-60" aria-hidden />
      <span className="text-foreground font-medium" aria-current="page">
        {displayName}
      </span>
    </nav>
  );
}
