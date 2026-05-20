import { ROUTES } from '@/constants';
import type { PublicPriceProductDetail } from '@/lib/public-prices-fetch';
import type { PageBreadcrumbItem } from '@/shared/components/layout/page-breadcrumb';
import { PageBreadcrumb } from '@/shared/components/layout/page-breadcrumb';

type PriceDetailBreadcrumbProps = {
  detail: PublicPriceProductDetail;
};

function categoryPricesHref(categoryId: string): string {
  return ROUTES.PRICES_BY_CATEGORY(categoryId);
}

export function buildPriceDetailBreadcrumbItems(
  detail: PublicPriceProductDetail
): PageBreadcrumbItem[] {
  return [
    { label: 'خانه', href: ROUTES.HOME },
    { label: 'قیمت ضایعات', href: ROUTES.PRICES },
    { label: detail.categoryName, href: categoryPricesHref(detail.categoryId) },
    { label: detail.productName },
  ];
}

export function PriceDetailBreadcrumb({ detail }: PriceDetailBreadcrumbProps) {
  return <PageBreadcrumb items={buildPriceDetailBreadcrumbItems(detail)} />;
}
