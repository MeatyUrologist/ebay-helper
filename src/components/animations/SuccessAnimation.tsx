'use client';

import { useEffect } from 'react';
import { useConverterStore } from '@/stores/converterStore';
import { getGameCategory, GameCategory } from '@/lib/constants/tcgGames';
import { PokemonAnimation } from './PokemonAnimation';
import { MagicAnimation } from './MagicAnimation';
import { YugiohAnimation } from './YugiohAnimation';
import { DefaultAnimation } from './DefaultAnimation';
import styles from './SuccessAnimation.module.css';

export function SuccessAnimation() {
  const { showSuccess, setShowSuccess, config, resetProgress } = useConverterStore();

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
        resetProgress();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [showSuccess, setShowSuccess, resetProgress]);

  if (!showSuccess) return null;

  const gameCategory: GameCategory = getGameCategory(config.gameType);

  const renderAnimation = () => {
    switch (gameCategory) {
      case 'pokemon':
        return <PokemonAnimation />;
      case 'magic':
        return <MagicAnimation />;
      case 'yugioh':
        return <YugiohAnimation />;
      default:
        return <DefaultAnimation />;
    }
  };

  return (
    <div className={styles.overlay} onClick={() => setShowSuccess(false)}>
      <div className={styles.content} onClick={(e) => e.stopPropagation()}>
        {renderAnimation()}
        <h2 className={styles.title}>Conversion Complete!</h2>
        <p className={styles.subtitle}>Your eBay listing file has been downloaded</p>
      </div>
    </div>
  );
}
