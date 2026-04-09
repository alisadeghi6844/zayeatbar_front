'use client';

import menuData from '@/features/layout/data/category-mega-menu.json';
import { cn } from '@/utils';
import {
  ChevronDown,
  ChevronLeft,
  Circle,
  CircleDashed,
  Cpu,
  Disc3,
  Droplets,
  Gauge,
  Grid2x2,
  Layers3,
  Lightbulb,
  type LucideIcon,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  SquareStack,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

type MenuLeaf = { id: string; title: string; href: string };
type MenuBranch = {
  id: string;
  title: string;
  href: string;
  icon: string;
  count?: string;
  childrenTitle?: string;
  children?: MenuBranch[];
  productsTitle?: string;
  products?: MenuLeaf[];
};
type TopCategory = {
  id: string;
  title: string;
  href: string;
  icon: string;
  count?: string;
  childrenTitle?: string;
  children: MenuBranch[];
};

const ICONS: Record<string, LucideIcon> = {
  layers3: Layers3,
  gauge: Gauge,
  'circle-dashed': CircleDashed,
  sparkles: Sparkles,
  cpu: Cpu,
  wrench: Wrench,
  droplets: Droplets,
  lightbulb: Lightbulb,
  disc3: Disc3,
  'shield-check': ShieldCheck,
  'package-search': PackageSearch,
};

export function CategoryMegaMenu() {
  const [open, setOpen] = useState(false);
  const [activeTop, setActiveTop] = useState<string | null>(null);
  const [activeLevel2, setActiveLevel2] = useState<string | null>(null);
  const [activeLevel3, setActiveLevel3] = useState<string | null>(null);

  const categories = menuData.categories as TopCategory[];

  const currentTop = useMemo(
    () => categories.find((c) => c.id === activeTop),
    [categories, activeTop]
  );
  const currentLevel2 = useMemo(
    () => currentTop?.children.find((s) => s.id === activeLevel2),
    [currentTop, activeLevel2]
  );
  const currentLevel3 = useMemo(
    () => currentLevel2?.children?.find((s) => s.id === activeLevel3),
    [currentLevel2, activeLevel3]
  );

  const column3Branches = currentLevel2?.children;
  const column3Products = currentLevel2?.products;
  const column4Branches = currentLevel3?.children;
  const column4Products = currentLevel3?.products;

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        setOpen(false);
        setActiveTop(null);
        setActiveLevel2(null);
        setActiveLevel3(null);
      }}
    >
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
          open ? 'bg-primary/15 text-primary' : 'bg-primary/10 text-primary hover:bg-primary/15'
        )}
        aria-expanded={open}
      >
        {menuData.triggerLabel}
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 top-[88px] z-40 bg-black/25 backdrop-blur-[2px]" />
          <div className="absolute right-0 top-full z-[60] w-[min(1220px,calc(100vw-4rem))] pt-1.5">
            <div
              dir="rtl"
              className="grid min-h-[430px] grid-cols-4 divide-x divide-[#e8eaf2] overflow-hidden rounded-2xl border border-[#e8eaf2] bg-white p-3 shadow-[0_30px_70px_rgba(15,23,42,0.18)]"
            >
              <div className="p-3 space-y-1.5">
                <h4 className="mb-2 text-xs font-bold text-[#5f6277] inline-flex items-center gap-1">
                  <Layers3 className="h-3.5 w-3.5 text-[#8b8fa8]" />
                  {menuData.firstColumnTitle}
                </h4>
                {categories.map((cat) => {
                  const Icon = ICONS[cat.icon] ?? SquareStack;
                  const active = cat.id === currentTop?.id;
                  return (
                    <Link
                      key={cat.id}
                      href={cat.href}
                      onMouseEnter={() => {
                        setActiveTop(cat.id);
                        setActiveLevel2(null);
                        setActiveLevel3(null);
                      }}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-2.5 py-2 text-sm transition-colors',
                        active
                          ? 'bg-[#f0edff] text-[#7b68ee] font-semibold'
                          : 'text-[#272a37] hover:bg-[#f7f8fc]'
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {cat.title}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        {cat.count && (
                          <span className="rounded-full bg-[#eef1f7] px-2 py-0.5 text-[10px] font-semibold text-[#8d95aa]">
                            {cat.count}
                          </span>
                        )}
                        <ChevronLeft className="h-4 w-4 opacity-70" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="p-3 space-y-1.5">
                <h4 className="mb-2 min-h-4 text-xs font-bold text-[#5f6277] inline-flex items-center gap-1">
                  <Grid2x2 className="h-3.5 w-3.5 text-[#8b8fa8]" />
                  {currentTop?.childrenTitle}
                </h4>
                {currentTop?.children.map((system) => {
                  const Icon = ICONS[system.icon] ?? SquareStack;
                  const active = system.id === currentLevel2?.id;
                  return (
                    <Link
                      key={system.id}
                      href={system.href}
                      onMouseEnter={() => {
                        setActiveLevel2(system.id);
                        setActiveLevel3(null);
                      }}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-2.5 py-2 text-sm transition-colors',
                        active
                          ? 'bg-[#f0edff] text-[#7b68ee] font-semibold'
                          : 'text-[#272a37] hover:bg-[#f7f8fc]'
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {system.title}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        {system.count && (
                          <span className="rounded-full bg-[#eef1f7] px-2 py-0.5 text-[10px] font-semibold text-[#8d95aa]">
                            {system.count}
                          </span>
                        )}
                        <ChevronLeft className="h-4 w-4 opacity-70" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="p-3 space-y-1.5">
                <h4 className="mb-2 min-h-4 text-xs font-bold text-[#5f6277] inline-flex items-center gap-1">
                  <Grid2x2 className="h-3.5 w-3.5 text-[#8b8fa8]" />
                  {currentLevel2 &&
                    (column3Branches ? currentLevel2.childrenTitle : currentLevel2.productsTitle)}
                </h4>
                {column3Branches?.map((branch) => {
                  const Icon = ICONS[branch.icon] ?? SquareStack;
                  const active = branch.id === currentLevel3?.id;
                  return (
                    <Link
                      key={branch.id}
                      href={branch.href}
                      onMouseEnter={() => setActiveLevel3(branch.id)}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-2.5 py-2 text-sm transition-colors',
                        active
                          ? 'bg-[#f0edff] text-[#7b68ee] font-semibold'
                          : 'text-[#272a37] hover:bg-[#f7f8fc]'
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {branch.title}
                      </span>
                      <ChevronLeft className="h-4 w-4 opacity-60" />
                    </Link>
                  );
                })}
                {column3Products?.map((leaf) => (
                  <Link
                    key={leaf.id}
                    href={leaf.href}
                    className="flex items-center rounded-xl px-2.5 py-2 text-sm text-[#272a37] transition-colors hover:bg-[#f7f8fc]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Circle className="h-2.5 w-2.5 fill-current text-[#c8ccda]" />
                      {leaf.title}
                    </span>
                  </Link>
                ))}
              </div>

              <div className="p-3 space-y-1.5">
                <h4 className="mb-2 min-h-4 text-xs font-bold text-[#5f6277] inline-flex items-center gap-1">
                  <Grid2x2 className="h-3.5 w-3.5 text-[#8b8fa8]" />
                  {currentLevel3 &&
                    (column4Branches ? currentLevel3.childrenTitle : currentLevel3.productsTitle)}
                </h4>
                {column4Branches?.map((branch) => (
                  <Link
                    key={branch.id}
                    href={branch.href}
                    className="flex items-center justify-between rounded-xl px-2.5 py-2 text-sm text-[#272a37] transition-colors hover:bg-[#f7f8fc]"
                  >
                    <span>{branch.title}</span>
                    <ChevronLeft className="h-4 w-4 opacity-60" />
                  </Link>
                ))}
                {column4Products?.map((leaf) => (
                  <Link
                    key={leaf.id}
                    href={leaf.href}
                    className="flex items-center rounded-xl px-2.5 py-2 text-sm text-[#272a37] transition-colors hover:bg-[#f7f8fc]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Circle className="h-2.5 w-2.5 fill-current text-[#c8ccda]" />
                      {leaf.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
