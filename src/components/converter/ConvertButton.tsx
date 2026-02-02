'use client';

import { useCallback } from 'react';
import { Download, AlertCircle, Upload } from 'lucide-react';
import { Button, Progress } from '@/components/ui';
import { useConverterStore } from '@/stores/converterStore';
import { generateEbayCSV, downloadBlob } from '@/lib/generators/ebayTemplateGenerator';
import { getGameCategory } from '@/lib/constants/tcgGames';
import styles from './ConvertButton.module.css';

export function ConvertButton() {
  const { cards, config, progress, setProgress, resetProgress, setShowSuccess, updateCard } = useConverterStore();

  const cardsWithInvalidPrice = cards.filter((c) => c.price < 0.99);
  const canConvert = cards.length > 0 && config.gameType && cardsWithInvalidPrice.length === 0;
  const isProcessing = progress.status === 'uploading' || progress.status === 'generating';

  // Check if there are cards with local images that need uploading
  const cardsNeedingUpload = cards.filter(
    (c) => c.imageFile && c.uploadStatus !== 'success' && config.imgbbApiKey
  );

  const uploadAllImages = useCallback(async () => {
    if (!config.imgbbApiKey) return;

    // Get fresh list of cards needing upload
    const currentCards = useConverterStore.getState().cards;
    const toUpload = currentCards.filter(
      (c) => c.imageFile && c.uploadStatus !== 'success'
    );

    if (toUpload.length === 0) return;

    setProgress({
      status: 'uploading',
      currentStep: 0,
      totalSteps: toUpload.length,
      message: 'Uploading images...',
    });

    for (let i = 0; i < toUpload.length; i++) {
      const card = toUpload[i];
      if (!card.imageFile) continue;

      updateCard(card.id, { uploadStatus: 'uploading' });

      try {
        const formData = new FormData();
        formData.append('image', card.imageFile);
        formData.append('apiKey', config.imgbbApiKey);

        const response = await fetch('/api/upload-image', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Upload failed');
        }

        updateCard(card.id, {
          imageUrl: result.url,
          uploadStatus: 'success',
          uploadProgress: 100,
        });
      } catch (error) {
        console.error('Failed to upload image:', error);
        updateCard(card.id, { uploadStatus: 'error' });
      }

      setProgress({
        status: 'uploading',
        currentStep: i + 1,
        totalSteps: toUpload.length,
        message: `Uploading images (${i + 1}/${toUpload.length})...`,
      });
    }
  }, [config.imgbbApiKey, updateCard, setProgress]);

  const handleUploadAllImages = useCallback(async () => {
    await uploadAllImages();
    // Reset progress after standalone upload
    resetProgress();
  }, [uploadAllImages, resetProgress]);

  const handleConvert = useCallback(async () => {
    if (!canConvert) return;

    try {
      // Step 1: Upload any pending images
      const currentCards = useConverterStore.getState().cards;
      const needsUpload = currentCards.filter(
        (c) => c.imageFile && c.uploadStatus !== 'success' && config.imgbbApiKey
      );

      if (needsUpload.length > 0) {
        await uploadAllImages();
      }

      // Step 2: Generate CSV
      setProgress({
        status: 'generating',
        currentStep: 0,
        totalSteps: 1,
        message: 'Generating eBay listing file...',
      });

      // Get fresh cards state after uploads
      const freshCards = useConverterStore.getState().cards;
      const blob = generateEbayCSV({ cards: freshCards, config });

      // Generate filename with game type and date
      const date = new Date().toISOString().split('T')[0];
      const gameCategory = getGameCategory(config.gameType);
      const filename = `ebay-listings-${gameCategory}-${date}.csv`;

      // Download the file
      downloadBlob(blob, filename);

      // Show success animation
      setProgress({
        status: 'complete',
        currentStep: 1,
        totalSteps: 1,
        message: 'Conversion complete!',
      });

      setShowSuccess(true);
    } catch (error) {
      console.error('Conversion failed:', error);
      setProgress({
        status: 'error',
        currentStep: 0,
        totalSteps: 0,
        message: error instanceof Error ? error.message : 'Conversion failed',
      });
    }
  }, [canConvert, uploadAllImages, config, setProgress, setShowSuccess]);

  if (cards.length === 0) {
    return null;
  }

  // Check for cards with localhost images (blob URLs)
  const cardsWithLocalImages = cards.filter(
    (c) => c.imageUrl && c.imageUrl.startsWith('blob:')
  );
  const hasLocalImages = cardsWithLocalImages.length > 0;
  const noApiKey = !config.imgbbApiKey;

  return (
    <div className={styles.container}>
      {progress.status === 'error' && (
        <div className={styles.error}>
          <AlertCircle size={16} />
          <span>{progress.message}</span>
        </div>
      )}

      {hasLocalImages && noApiKey && (
        <div className={styles.warning}>
          <AlertCircle size={16} />
          <span>
            {cardsWithLocalImages.length} card(s) have local images. Add an ImgBB API key to upload them, or they won&apos;t be included in the export.
          </span>
        </div>
      )}

      {cardsWithInvalidPrice.length > 0 && (
        <div className={styles.error}>
          <AlertCircle size={16} />
          <span>
            {cardsWithInvalidPrice.length} card(s) have prices below $0.99. Please fix before converting.
          </span>
        </div>
      )}

      {isProcessing && (
        <div className={styles.progress}>
          <Progress
            value={progress.currentStep}
            max={progress.totalSteps}
            label={progress.message}
            showPercentage
          />
        </div>
      )}

      <div className={styles.buttons}>
        {cardsNeedingUpload.length > 0 && (
          <Button
            variant="secondary"
            size="lg"
            onClick={handleUploadAllImages}
            disabled={isProcessing}
          >
            <Upload size={20} />
            <span>Upload {cardsNeedingUpload.length} Images</span>
          </Button>
        )}

        <Button
          variant="primary"
          size="lg"
          onClick={handleConvert}
          disabled={!canConvert || isProcessing}
          loading={isProcessing}
          className={styles.button}
        >
          <Download size={20} />
          <span>Convert & Download</span>
        </Button>
      </div>

      {!config.gameType && (
        <p className={styles.hint}>Please select a game type to continue</p>
      )}
    </div>
  );
}
