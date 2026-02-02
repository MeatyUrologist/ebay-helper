'use client';

import { forwardRef, TextareaHTMLAttributes } from 'react';
import styles from './Textarea.module.css';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, required, className = '', ...props }, ref) => {
    const textareaClasses = [
      styles.textarea,
      error && styles['textarea-error'],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={styles['form-group']}>
        {label && (
          <label className={`${styles['form-label']} ${required ? styles['form-label-required'] : ''}`}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={textareaClasses}
          aria-invalid={!!error}
          {...props}
        />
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

Textarea.displayName = 'Textarea';
