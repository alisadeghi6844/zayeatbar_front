'use client';

import { SearchBox } from '@/shared/components';

export function HeroSearchPanel() {
  return (
    <div className="mb-2.5 max-sm:mb-2 min-[998px]:mb-3.5">
      <SearchBox
        placeholder="چی می‌خوای بخری یا بفروشی؟"
        containerClassName="h-auto rounded-lg border border-border bg-background p-1.5 max-sm:rounded-md max-sm:p-1"
        showActionButton={true}
        actionButtonText="جستجو"
        iconSize={20}
      />
    </div>
  );
}
