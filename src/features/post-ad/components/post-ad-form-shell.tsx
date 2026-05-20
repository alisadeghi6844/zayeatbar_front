import { Card } from '@/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { PostAdStepper } from './post-ad-stepper';

export type PostAdStep = {
  id: number;
  label: string;
};

type PostAdFormShellProps = {
  title: string;
  subtitle?: string;
  /** لینک بازگشت در هدر کارت (با عنوان: justify-between) */
  backNav?: { href: string; label: string };
  steps: PostAdStep[];
  currentStep: number;
  completedSteps?: number[];
  children: React.ReactNode;
};

export function PostAdFormShell({
  title,
  subtitle,
  backNav,
  steps,
  currentStep,
  completedSteps = [],
  children,
}: PostAdFormShellProps) {
  return (
    <section className="mx-auto w-full max-w-[960px] overflow-x-hidden px-3 pb-20 pt-2 max-md:pb-24 md:px-6 md:pb-10 md:pt-6">
      <Card className="overflow-hidden rounded-xl border-border shadow-[0_12px_32px_rgba(15,23,36,0.04)] max-md:rounded-lg max-md:shadow-sm">
        <div className="border-b border-border bg-card px-3 py-3 max-md:py-2.5 md:px-10 md:py-5">
          <div className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1.5 max-md:flex-row-reverse md:gap-x-3 md:gap-y-2">
            <h1 className="min-w-0 flex-1 text-start text-base font-extrabold text-foreground max-md:flex-none max-md:text-end md:text-xl md:text-2xl">
              {title}
            </h1>
            {backNav ? (
              <Link
                href={backNav.href}
                aria-label={backNav.label}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-orange-500 transition-colors hover:text-orange-600 sm:text-sm dark:text-orange-400 dark:hover:text-orange-300"
              >
                <ArrowRight className="size-4 shrink-0" aria-hidden />
                <span className="hidden md:inline">{backNav.label}</span>
              </Link>
            ) : null}
          </div>
          {subtitle ? (
            <p className="mt-1 text-xs text-muted-foreground max-md:text-end md:mt-1.5 md:text-start md:text-sm md:text-[15px]">
              {subtitle}
            </p>
          ) : null}
        </div>

        <div className="hidden border-b border-border bg-card px-5 py-6 md:block md:px-8">
          <PostAdStepper steps={steps} currentStep={currentStep} completedSteps={completedSteps} />
        </div>

        <div className="p-3 max-md:space-y-8 md:p-10">{children}</div>
      </Card>
    </section>
  );
}
