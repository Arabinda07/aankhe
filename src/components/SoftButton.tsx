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
    primary: 'text-parichay-accent hover:text-parichay-accent-dark font-semibold',
    secondary: 'text-parichay-text hover:text-parichay-accent',
    ghost: 'text-parichay-muted hover:text-parichay-text',
    danger: 'text-parichay-danger'
  };

  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-11 min-w-11 max-w-full items-center gap-2 py-2 text-left font-medium leading-snug disabled:text-parichay-muted disabled:cursor-not-allowed',
        forward && "forward-action",
        variants[variant],
        size === 'sm' ? 'text-sm' : 'text-base',
        className
      )}
      {...props}
    >
      {children}
      {forward && <ArrowRight size={20} aria-hidden="true" className="shrink-0" />}
    </button>
  );
}
