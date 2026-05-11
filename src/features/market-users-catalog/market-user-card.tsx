import { ROUTES } from '@/constants';
import { BrowseListingCard } from '@/features/browse-layout';
import { formatListingRelativeTime } from '@/features/browse-layout/lib/listing-catalog-mappers';
import { buildAvatarDisplayUrl } from '@/lib/build-avatar-display-url';
import type { MarketUserSide, PublicMarketUser } from '@/lib/public-market-users-fetch';

/** شرکت؛ وگرنه نام و نام خانوادگی؛ اگر چیزی نبود خالی */
function displayName(user: PublicMarketUser): string {
  const companyName = user.companyName?.trim();
  if (companyName) return companyName;
  const full = `${user.firstName?.trim() ?? ''} ${user.lastName?.trim() ?? ''}`.trim();
  return full;
}

function cardImageAlt(user: PublicMarketUser, side: MarketUserSide): string {
  return displayName(user) || (side === 'buyers' ? 'خریدار' : 'فروشنده');
}

function subtitleLine(user: PublicMarketUser): string {
  const userTypeLabel = user.userType === 'COMPANY' ? 'حقوقی' : 'حقیقی';
  const marketSideLabel =
    user.marketSide === 'BOTH'
      ? 'خریدار و فروشنده'
      : user.marketSide === 'BUYER'
        ? 'خریدار'
        : 'فروشنده';
  return `${userTypeLabel} • ${marketSideLabel}`;
}

/** نمایش: `cityName, provinceName`؛ اگر نام نبود fallback به `city` / `province` */
function locationLine(user: PublicMarketUser): string {
  const city = user.cityName?.trim() || user.city?.trim();
  const province = user.provinceName?.trim() || user.province?.trim();
  if (city && province) return `${city}, ${province}`;
  return city ?? province ?? '';
}

export function MarketUserCard({ user, side }: { user: PublicMarketUser; side: MarketUserSide }) {
  const avatar = buildAvatarDisplayUrl(user.avatar, user.avatarPath) ?? '/images/images.jpg';
  const createdAt = user.createdAt ? formatListingRelativeTime(user.createdAt) : 'تاریخ نامشخص';
  const level3 = user.verificationLevel === 'LEVEL_3_DOCUMENTS_UPLOADED';
  const title = displayName(user);
  const loc = locationLine(user);

  return (
    <BrowseListingCard
      href={ROUTES.MARKET_USER_PROFILE(user.id)}
      imageSrc={avatar}
      imageAlt={cardImageAlt(user, side)}
      badgeLabel={side === 'buyers' ? 'خریدار' : 'فروشنده'}
      listingKind={side === 'buyers' ? 'buy' : 'sale'}
      locationLine={loc}
      timeLine={createdAt}
      title={title}
      subtitle={subtitleLine(user)}
      footerHighlight={level3 ? 'احراز سطح ۳' : undefined}
    />
  );
}
