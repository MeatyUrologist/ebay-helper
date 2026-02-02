'use client';

import { forwardRef, SelectHTMLAttributes } from 'react';
import styles from './Select.module.css';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, hint, error, options, placeholder, required, className = '', ...props },
    ref
  ) => {
    const selectClasses = [styles.select, error && styles['select-error'], className]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={styles['form-group']}>
        {label && (
          <label className={`${styles['form-label']} ${required ? styles['form-label-required'] : ''}`}>
            {label}
          </label>
        )}
        <div className={styles['select-wrapper']}>
          <select ref={ref} className={selectClasses} aria-invalid={!!error} {...props}>
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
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

Select.displayName = 'Select';
