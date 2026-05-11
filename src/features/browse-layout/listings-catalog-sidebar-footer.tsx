import {
  SidebarFooterCopyright,
  SidebarFooterEnamad,
  SidebarFooterLegalLinks,
} from '@/shared/components/common/sidebar-footer-legal-links';

/** لینک‌های فوتر داخل سایدبار کاتالوگ (ثابت در انتهای پنل). */
export function ListingsCatalogSidebarFooter() {
  return (
    <div className="border-t border-border/80 bg-card px-2.5 py-2.5">
      <SidebarFooterLegalLinks />
      <SidebarFooterEnamad />
      <SidebarFooterCopyright />
    </div>
  );
}
