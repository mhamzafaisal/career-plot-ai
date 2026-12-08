import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#0F1E2E] text-white border-[#0F1E2E]',
        mint: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
        amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        slate: 'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0]',
        rose: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      },
    },
    defaultVariants: {
      variant: 'slate',
    },
  }
);

const Badge = React.forwardRef(({ className, variant, ...props }, ref) => (
  <span
    ref={ref}
    className={cn(badgeVariants({ variant }), className)}
    {...props}
  />
));
Badge.displayName = 'Badge';

export { Badge, badgeVariants };
