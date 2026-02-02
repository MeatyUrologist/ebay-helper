'use client';

import styles from './MagicAnimation.module.css';

const manaColors = ['#f8e7b9', '#aae0fa', '#cbc2bf', '#f9aa8f', '#9bd3ae'];

export function MagicAnimation() {
  return (
    <div className={styles.container}>
      <div className={styles.ring}>
        {manaColors.map((color, i) => (
          <div
            key={i}
            className={styles.manaSymbol}
            style={{
              '--color': color,
              '--rotation': `${i * 72}deg`,
              '--delay': `${i * 0.1}s`,
            } as React.CSSProperties}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className={styles.manaIcon}>
              {i === 0 && ( // Plains (white)
                <circle cx="12" cy="12" r="8" />
              )}
              {i === 1 && ( // Island (blue)
                <path d="M12 4C7 4 3 8 3 12s4 8 9 8c-2-2-3-5-3-8s1-6 3-8z" />
              )}
              {i === 2 && ( // Swamp (black)
                <path d="M12 4l-8 16h16L12 4zm0 5l4 8H8l4-8z" />
              )}
              {i === 3 && ( // Mountain (red)
                <path d="M2 20h20L12 4 2 20zm4-2l6-10 6 10H6z" />
              )}
              {i === 4 && ( // Forest (green)
                <path d="M12 2L4 14h3v8h10v-8h3L12 2zm0 4l4 6h-2v6h-4v-6H8l4-6z" />
              )}
            </svg>
          </div>
        ))}
      </div>
      <div className={styles.center}>
        <div className={styles.star} />
      </div>
      <div className={styles.glow} />
    </div>
  );
}
