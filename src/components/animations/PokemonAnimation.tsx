'use client';

import styles from './PokemonAnimation.module.css';

export function PokemonAnimation() {
  return (
    <div className={styles.container}>
      <div className={styles.pokeball}>
        <div className={styles.pokeballTop} />
        <div className={styles.pokeballCenter}>
          <div className={styles.pokeballButton} />
        </div>
        <div className={styles.pokeballBottom} />
      </div>
      <div className={styles.sparkles}>
        {[...Array(8)].map((_, i) => (
          <div key={i} className={styles.sparkle} style={{ '--delay': `${i * 0.1}s` } as React.CSSProperties} />
        ))}
      </div>
      <div className={styles.glow} />
    </div>
  );
}
