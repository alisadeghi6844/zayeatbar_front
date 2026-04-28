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
    <section className="mx-auto w-full max-w-[960px] overflow-x-hidden px-4 pb-10 pt-6 md:px-6">
      <Card className="overflow-hidden rounded-xl border-border shadow-[0_12px_32px_rgba(15,23,36,0.04)]">
        <div className="border-b border-border bg-card px-5 py-5 md:px-10">
          <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h1 className="min-w-0 flex-1 text-start text-xl font-extrabold text-foreground md:text-2xl">
              {title}
            </h1>
            {backNav ? (
              <Link
                href={backNav.href}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-orange-500 transition-colors hover:text-orange-600 dark:text-orange-400 dark:hover:text-orange-300"
              >
                <ArrowRight className="size-4 shrink-0" aria-hidden />
                {backNav.label}
              </Link>
            ) : null}
          </div>
          {subtitle ? (
            <p className="mt-1.5 text-sm text-muted-foreground md:text-[15px]">{subtitle}</p>
          ) : null}
        </div>

        <div className="border-b border-border bg-card px-5 py-6 md:px-8">
          <PostAdStepper steps={steps} currentStep={currentStep} completedSteps={completedSteps} />
        </div>

        <div className="p-5 md:p-10">{children}</div>
      </Card>
    </section>
  );
}
