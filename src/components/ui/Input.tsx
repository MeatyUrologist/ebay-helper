'use client';

import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';
import styles from './Input.module.css';

type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  inputSize?: InputSize;
  required?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      icon,
      iconPosition = 'left',
      inputSize = 'md',
      required,
      className = '',
      ...props
    },
    ref
  ) => {
    const inputClasses = [
      styles.input,
      styles[`input-${inputSize}`],
      error && styles['input-error'],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const wrapperClasses = [
      styles['input-wrapper'],
      icon && styles[`input-wrapper-${iconPosition}`],
    ]
      .filter(Boolean)
      .join(' ');

    const input = (
      <input
        ref={ref}
        className={inputClasses}
        aria-invalid={!!error}
        {...props}
      />
    );

    return (
      <div className={styles['form-group']}>
        {label && (
          <label className={`${styles['form-label']} ${required ? styles['form-label-required'] : ''}`}>
            {label}
          </label>
        )}
        {icon ? (
          <div className={wrapperClasses}>
            <span className={styles['input-wrapper-icon']}>{icon}</span>
            {input}
          </div>
        ) : (
          input
        )}
        {hint && !error && <span className={styles['form-hint']}>{hint}</span>}
        {error && (
          <div className={styles['form-error']}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
