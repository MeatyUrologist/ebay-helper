'use client';

import { ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const classes = [styles.card, styles[`card-padding-${padding}`], className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className={styles['card-header']}>
      <div>
        <h3 className={styles['card-title']}>{title}</h3>
        {subtitle && <p className={styles['card-subtitle']}>{subtitle}</p>}
      </div>
      {action && <div className={styles['card-action']}>{action}</div>}
    </div>
  );
}

export function CardContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${styles['card-content']} ${className}`}>{children}</div>;
}
