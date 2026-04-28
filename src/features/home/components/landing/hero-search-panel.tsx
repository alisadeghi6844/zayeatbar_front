'use client';

import { SearchBox } from '@/shared/components';

export function HeroSearchPanel() {
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-sm mb-3.5">
      <SearchBox
        placeholder="چی می‌خوای بخری یا بفروشی؟"
        containerClassName="bg-background border border-border rounded-lg p-2 h-auto"
        showActionButton={true}
        actionButtonText="جستجو"
        iconSize={22}
      />
    </div>
  );
}
