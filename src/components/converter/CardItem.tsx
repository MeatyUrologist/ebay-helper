'use client';

import { useCallback, useState } from 'react';
import { ImagePlus, Check, AlertCircle, Loader2, X, Link as LinkIcon, GripVertical } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Card as CardType } from '@/types';
import { useConverterStore } from '@/stores/converterStore';
import { Button, Input } from '@/components/ui';
import styles from './CardItem.module.css';

interface CardItemProps {
  card: CardType;
}

export function CardItem({ card }: CardItemProps) {
  const { config, updateCard } = useConverterStore();
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [isEditingQty, setIsEditingQty] = useState(false);
  const [tempPrice, setTempPrice] = useState(card.price.toString());
  const [tempQty, setTempQty] = useState(card.quantity.toString());

  const uploadImage = useCallback(
    async (file: File) => {
      // Update with local file first for preview
      const localUrl = URL.createObjectURL(file);
      updateCard(card.id, { imageFile: file, imageUrl: localUrl, uploadStatus: 'pending' });

      // If API key is available, upload to ImgBB
      if (config.imgbbApiKey) {
        updateCard(card.id, { uploadStatus: 'uploading' });

        try {
          const formData = new FormData();
          formData.append('image', file);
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
      }
    },
    [card.id, config.imgbbApiKey, updateCard]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        uploadImage(file);
      }
    },
    [uploadImage]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] },
    multiple: false,
    noClick: !!card.imageUrl,
  });

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        uploadImage(file);
      }
    },
    [uploadImage]
  );

  const handleManualUrl = useCallback(() => {
    if (manualUrl.trim()) {
      updateCard(card.id, {
        imageUrl: manualUrl.trim(),
        uploadStatus: 'success',
      });
      setShowUrlInput(false);
      setManualUrl('');
    }
  }, [card.id, manualUrl, updateCard]);

  const handleRemoveImage = useCallback(() => {
    updateCard(card.id, {
      imageUrl: null,
      imageFile: null,
      uploadStatus: 'pending',
      uploadProgress: 0,
    });
  }, [card.id, updateCard]);

  const handlePriceBlur = useCallback(() => {
    const newPrice = parseFloat(tempPrice) || 0;
    updateCard(card.id, { price: newPrice });
    setIsEditingPrice(false);
  }, [card.id, tempPrice, updateCard]);

  const handleQtyBlur = useCallback(() => {
    const newQty = parseInt(tempQty, 10) || 1;
    updateCard(card.id, { quantity: newQty });
    setIsEditingQty(false);
  }, [card.id, tempQty, updateCard]);

  const renderUploadStatus = () => {
    switch (card.uploadStatus) {
      case 'uploading':
        return (
          <div className={styles.statusUploading}>
            <Loader2 className={styles.spinner} size={14} />
            <span>Uploading...</span>
          </div>
        );
      case 'success':
        return (
          <div className={styles.statusSuccess}>
            <Check size={14} />
            <span>Uploaded</span>
          </div>
        );
      case 'error':
        return (
          <div className={styles.statusError}>
            <AlertCircle size={14} />
            <span>Failed</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.card}>
      <div
        {...getRootProps()}
        className={`${styles.imageSection} ${isDragActive ? styles.imageSectionDragActive : ''}`}
      >
        <input {...getInputProps()} />
        {card.imageUrl ? (
          <div className={styles.imagePreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={card.imageUrl} alt={card.productName} className={styles.image} />
            <button
              className={styles.removeButton}
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveImage();
              }}
            >
              <X size={14} />
            </button>
          </div>
        ) : showUrlInput ? (
          <div className={styles.urlInput} onClick={(e) => e.stopPropagation()}>
            <Input
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="Image URL..."
              inputSize="sm"
            />
            <div className={styles.urlButtons}>
              <Button variant="primary" size="sm" onClick={handleManualUrl}>
                Set
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowUrlInput(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.uploadArea}>
            <label className={styles.uploadLabel}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className={styles.hiddenInput}
              />
              <ImagePlus size={20} />
              <span>{isDragActive ? 'Drop here' : 'Add Image'}</span>
            </label>
            <button
              className={styles.urlLink}
              onClick={(e) => {
                e.stopPropagation();
                setShowUrlInput(true);
              }}
            >
              <LinkIcon size={12} />
              <span>URL</span>
            </button>
          </div>
        )}
        {renderUploadStatus()}
      </div>

      <div className={styles.details}>
        <h4 className={styles.productName}>{card.productName}</h4>
        <div className={styles.meta}>
          <span className={styles.set}>{card.set}</span>
          {card.cardNumber && <span className={styles.number}>#{card.cardNumber}</span>}
        </div>
        <div className={styles.tags}>
          {card.variance && <span className={`${styles.tag} ${styles.tagVariance}`}>{card.variance}</span>}
          {card.rarity && <span className={styles.tag}>{card.rarity}</span>}
        </div>
        <div className={styles.footer}>
          {isEditingPrice ? (
            <input
              type="number"
              step="0.01"
              min="0.99"
              value={tempPrice}
              onChange={(e) => setTempPrice(e.target.value)}
              onBlur={handlePriceBlur}
              onKeyDown={(e) => e.key === 'Enter' && handlePriceBlur()}
              className={styles.priceInput}
              autoFocus
            />
          ) : (
            <button
              className={`${styles.price} ${card.price < 0.99 ? styles.priceInvalid : ''}`}
              onClick={() => {
                setTempPrice(card.price.toString());
                setIsEditingPrice(true);
              }}
              title={card.price < 0.99 ? 'Price must be at least $0.99' : undefined}
            >
              ${card.price.toFixed(2)}
            </button>
          )}
          {isEditingQty ? (
            <input
              type="number"
              min="1"
              value={tempQty}
              onChange={(e) => setTempQty(e.target.value)}
              onBlur={handleQtyBlur}
              onKeyDown={(e) => e.key === 'Enter' && handleQtyBlur()}
              className={styles.qtyInput}
              autoFocus
            />
          ) : (
            <button
              className={styles.quantity}
              onClick={() => {
                setTempQty(card.quantity.toString());
                setIsEditingQty(true);
              }}
            >
              Qty: {card.quantity}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
