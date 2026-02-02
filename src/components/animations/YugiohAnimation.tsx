'use client';

import styles from './YugiohAnimation.module.css';

export function YugiohAnimation() {
  return (
    <div className={styles.container}>
      <div className={styles.pyramid}>
        <div className={styles.pyramidFace} />
        <div className={styles.eye}>
          <div className={styles.eyeOuter}>
            <div className={styles.eyeInner}>
              <div className={styles.pupil} />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.rays}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className={styles.ray} style={{ '--rotation': `${i * 60}deg` } as React.CSSProperties} />
        ))}
      </div>
      <div className={styles.glow} />
    </div>
  );
}
