'use client';

import { Check } from 'lucide-react';
import styles from './DefaultAnimation.module.css';

export function DefaultAnimation() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.cardFront}>
          <div className={styles.cardPattern} />
        </div>
        <div className={styles.cardBack}>
          <div className={styles.checkCircle}>
            <Check size={32} strokeWidth={3} />
          </div>
        </div>
      </div>
      <div className={styles.particles}>
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={styles.particle}
            style={{ '--delay': `${i * 0.08}s`, '--angle': `${i * 30}deg` } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
