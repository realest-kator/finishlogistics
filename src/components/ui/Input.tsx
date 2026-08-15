'use client'

import React, { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || props.name

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-logistics-slate-700 mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={twMerge(
            'w-full px-4 py-2.5 rounded-lg border transition-colors duration-200',
            'bg-white text-logistics-slate-900 placeholder:text-logistics-slate-400',
            'focus:outline-none focus:ring-2 focus:ring-logistics-navy-500 focus:border-logistics-navy-500',
            'disabled:bg-logistics-slate-50 disabled:text-logistics-slate-500 disabled:cursor-not-allowed',
            error
              ? 'border-logistics-slate-500 focus:ring-logistics-slate-500 focus:border-logistics-slate-500'
              : 'border-logistics-slate-300 hover:border-logistics-slate-400',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-logistics-slate-500">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export { Input }