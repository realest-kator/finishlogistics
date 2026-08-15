'use client'

import React, { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  dot?: boolean
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    const variants = {
      default: 'bg-logistics-navy-100 text-logistics-navy-800',
      success: 'bg-logistics-success-100 text-logistics-success-800',
      warning: 'bg-logistics-warning-100 text-logistics-warning-800',
      danger: 'bg-red-100 text-red-800',
      info: 'bg-logistics-accent-100 text-logistics-accent-800',
      outline: 'bg-transparent border border-logistics-slate-300 text-logistics-slate-700',
    }

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base',
    }

    return (
      <span
        ref={ref}
        className={twMerge(
          'inline-flex items-center gap-1.5 font-medium rounded-full',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={twMerge(
              'w-1.5 h-1.5 rounded-full',
              variant === 'success' && 'bg-logistics-success-500',
              variant === 'warning' && 'bg-logistics-warning-500',
              variant === 'danger' && 'bg-red-500',
              variant === 'info' && 'bg-logistics-accent-500',
              variant === 'default' && 'bg-logistics-navy-500',
              variant === 'outline' && 'bg-logistics-slate-500'
            )}
          />
        )}
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'

export { Badge }