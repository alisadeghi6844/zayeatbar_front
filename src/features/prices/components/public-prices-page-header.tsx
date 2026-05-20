import { ROUTES } from '@/constants';
import { BASE_TITLE } from '@/features/prices/lib/public-prices-seo';
import type { PageBreadcrumbItem } from '@/shared/components/layout/page-breadcrumb';
import { PageBreadcrumb } from '@/shared/components/layout/page-breadcrumb';

type PublicPricesPageHeaderProps = {
  categoryName?: string;
};

export function buildPublicPricesBreadcrumbItems({
  categoryName,
}: PublicPricesPageHeaderProps): PageBreadcrumbItem[] {
  const items: PageBreadcrumbItem[] = [{ label: 'خانه', href: ROUTES.HOME }];

  if (categoryName) {
    items.push({ label: 'قیمت ضایعات', href: ROUTES.PRICES });
    items.push({ label: categoryName });
  } else {
    items.push({ label: 'قیمت ضایعات' });
  }

  return items;
}

export function PublicPricesPageHeader({ categoryName }: PublicPricesPageHeaderProps) {
  const heading = categoryName ? `قیمت ${categoryName}` : BASE_TITLE;

  return (
    <header className="mb-3 sm:mb-8">
      <div className="hidden sm:block">
        <PageBreadcrumb
          items={buildPublicPricesBreadcrumbItems({ categoryName })}
          className="mb-0 sm:mb-6"
        />
      </div>
      <h1
        id="public-prices-page-heading"
        className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
      >
        {heading}
      </h1>
    </header>
  );
}
