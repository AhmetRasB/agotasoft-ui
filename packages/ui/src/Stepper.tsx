import type { HTMLAttributes, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from './cn.js';

export interface Step {
  id: string;
  label: ReactNode;
  description?: ReactNode;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: Step[];
  /** Index of the current step; earlier steps are shown as done. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
}

/** Progress through a multi-step flow. Neutral colors; cobalt stays reserved for the primary action (D1). */
export function Stepper({ steps, current, orientation = 'horizontal', className, ...props }: StepperProps) {
  const vertical = orientation === 'vertical';
  return (
    <ol className={cn('flex', vertical ? 'flex-col gap-4' : 'items-start gap-2', className)} {...props}>
      {steps.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'upcoming';
        return (
          <li
            key={step.id}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cn('flex min-w-0 gap-2', !vertical && 'flex-1 items-start')}
          >
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-label font-semibold tabular-nums',
                state === 'done' && 'bg-foreground text-background',
                state === 'current' && 'border-2 border-foreground text-foreground',
                state === 'upcoming' && 'border border-input text-muted-foreground',
              )}
            >
              {state === 'done' ? <Check aria-hidden className="size-3.5" strokeWidth={2} /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col pt-0.5">
              <span className={cn('text-body font-medium', state === 'upcoming' ? 'text-muted-foreground' : 'text-foreground')}>
                {step.label}
                {state === 'done' && <span className="sr-only"> (tamamlandı)</span>}
              </span>
              {step.description && <span className="text-label text-muted-foreground">{step.description}</span>}
            </span>
            {!vertical && i < steps.length - 1 && <span aria-hidden className="mt-3 h-px min-w-4 flex-1 bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}
