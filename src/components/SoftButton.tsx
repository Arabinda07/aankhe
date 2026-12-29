/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import type React from 'react';
import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export interface SoftButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  forward?: boolean;
  className?: string; 
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  onFocus?: React.FocusEventHandler<HTMLButtonElement>;
  onPointerEnter?: React.PointerEventHandler<HTMLButtonElement>;
  onTouchStart?: React.TouchEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export function SoftButton({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  forward,
  className, 
  ...props 
}: SoftButtonProps) {
  const variants = {
    primary: 'bg-parichay-accent hover:bg-parichay-accent-dark text-parichay-on-accent',
    secondary: 'bg-parichay-control border border-parichay-border-strong text-parichay-text hover:bg-parichay-control-hover',
    ghost: 'bg-transparent text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text',
    danger: 'bg-parichay-danger-soft text-parichay-danger hover:bg-parichay-danger-soft/80 border border-parichay-danger/25'
  };

  const sizes = {
    sm: 'min-h-11 px-4 py-2 text-sm',
    md: 'min-h-12 px-6 py-3 text-base',
    lg: 'min-h-12 px-6 py-3 text-base'
  };

  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-sm font-medium leading-snug transition-colors duration-150 disabled:pointer-events-none disabled:bg-parichay-control-hover disabled:text-parichay-muted',
        forward && "forward-action",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
      {forward && <ArrowRight size={16} aria-hidden="true" className="shrink-0" />}
    </button>
  );
}
