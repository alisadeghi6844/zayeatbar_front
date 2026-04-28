import { cn } from '@/utils';
import { Check } from 'lucide-react';
import { Fragment } from 'react';
import type { PostAdStep } from './post-ad-form-shell';

type PostAdStepperProps = {
  steps: PostAdStep[];
  currentStep: number;
  completedSteps?: number[];
  className?: string;
};

export function PostAdStepper({
  steps,
  currentStep,
  completedSteps = [],
  className,
}: PostAdStepperProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex w-full min-w-0 items-center">
        {steps.map((step, index) => {
          const isActive = currentStep === step.id;
          const isCompleted = completedSteps.includes(step.id);
          const isLastStep = index === steps.length - 1;
          /** خط بعد از این مرحله وقتی رنگ می‌گیرد که خود این مرحله تکمیل شده باشد */
          const connectorAfterCompleted = isCompleted;

          return (
            <Fragment key={step.id}>
              <div className="flex shrink-0 items-center gap-2.5 md:gap-3">
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold leading-none',
                    isActive || isCompleted
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-secondary bg-secondary text-muted-foreground'
                  )}
                  aria-hidden
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span className="translate-y-[1px]">{step.id}</span>
                  )}
                </div>
                <span
                  className={cn(
                    'text-sm font-semibold leading-snug md:text-[15px]',
                    isActive || isCompleted ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {step.label}
                </span>
              </div>

              {!isLastStep ? (
                <span
                  className={cn(
                    'mx-1.5 hidden h-0.5 min-h-[2px] min-w-[0.5rem] flex-1 basis-0 self-center md:mx-2 md:block',
                    connectorAfterCompleted ? 'bg-primary' : 'bg-border'
                  )}
                  aria-hidden
                />
              ) : null}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
