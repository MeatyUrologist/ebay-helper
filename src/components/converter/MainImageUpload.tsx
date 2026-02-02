'use client';

import { useCallback, useState } from 'react';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardContent, FileUpload, Button, Input } from '@/components/ui';
import { useConverterStore } from '@/stores/converterStore';
import styles from './MainImageUpload.module.css';

export function MainImageUpload() {
  const { config, setConfig } = useConverterStore();
  const [uploading, setUploading] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      if (!config.imgbbApiKey) {
        setConfig({ mainImageFile: file });
        // Show preview using local URL
        const localUrl = URL.createObjectURL(file);
        setConfig({ mainImageUrl: localUrl });
        return;
      }

      setUploading(true);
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

        setConfig({ mainImageUrl: result.url, mainImageFile: file });
      } catch (error) {
        console.error('Failed to upload image:', error);
        alert(error instanceof Error ? error.message : 'Failed to upload image');
        // Fallback to local preview
        const localUrl = URL.createObjectURL(file);
        setConfig({ mainImageUrl: localUrl, mainImageFile: file });
      } finally {
        setUploading(false);
      }
    },
    [config.imgbbApiKey, setConfig]
  );

  const handleClear = useCallback(() => {
    setConfig({ mainImageUrl: null, mainImageFile: null });
  }, [setConfig]);

  const handleManualUrlSubmit = useCallback(() => {
    if (manualUrl.trim()) {
      setConfig({ mainImageUrl: manualUrl.trim() });
      setShowManualInput(false);
      setManualUrl('');
    }
  }, [manualUrl, setConfig]);

  if (config.mainImageUrl) {
    return (
      <Card padding="none" className={styles.card}>
        <CardHeader
          title="Main Listing Image"
          subtitle="This image will be used as the primary photo"
          action={
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <X size={16} />
              <span>Remove</span>
            </Button>
          }
        />
        <CardContent>
          <div className={styles.preview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={config.mainImageUrl} alt="Main listing" className={styles.previewImage} />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card padding="none" className={styles.card}>
      <CardHeader
        title="Main Listing Image"
        subtitle="Upload a primary image for your listings (optional)"
      />
      <CardContent>
        {uploading ? (
          <div className={styles.uploading}>
            <Loader2 className={styles.spinner} size={32} />
            <span>Uploading image...</span>
          </div>
        ) : showManualInput ? (
          <div className={styles.manualInput}>
            <Input
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              label="Image URL"
            />
            <div className={styles.manualButtons}>
              <Button variant="primary" size="sm" onClick={handleManualUrlSubmit}>
                Use URL
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowManualInput(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <FileUpload
              onFilesSelected={handleFilesSelected}
              accept={{
                'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
              }}
              label="Upload main image"
              subtitle="or drag and drop"
            />
            <button
              className={styles.manualLink}
              onClick={() => setShowManualInput(true)}
            >
              <ImagePlus size={14} />
              <span>Or enter an image URL manually</span>
            </button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
