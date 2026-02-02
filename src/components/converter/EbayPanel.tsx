'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Check, AlertCircle, LogOut, Upload, Layers, List } from 'lucide-react';
import { Card, CardHeader, CardContent, Input, Select, Button } from '@/components/ui';
import { useConverterStore } from '@/stores/converterStore';
import styles from './EbayPanel.module.css';

type UploadMode = 'bulk' | 'individual';

export function EbayPanel() {
  const { ebayConfig, setEbayConfig, clearEbayTokens, cards, config } = useConverterStore();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ success: boolean; message: string; note?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<UploadMode>('bulk');
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  const isConnected = !!ebayConfig.accessToken &&
    (!ebayConfig.tokenExpiry || ebayConfig.tokenExpiry > Date.now());

  // Handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('ebay_code');
    const ebayError = params.get('ebay_error');

    if (ebayError) {
      setError(ebayError);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    if (code && ebayConfig.clientId && ebayConfig.clientSecret) {
      // Exchange code for tokens
      exchangeCodeForTokens(code);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const exchangeCodeForTokens = async (code: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      const origin = window.location.origin;
      const redirectUri = `${origin}/api/ebay/callback`;

      const response = await fetch('/api/ebay/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          clientId: ebayConfig.clientId,
          clientSecret: ebayConfig.clientSecret,
          environment: ebayConfig.environment,
          redirectUri,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to connect to eBay');
      }

      setEbayConfig({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        tokenExpiry: Date.now() + (data.expiresIn * 1000),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnect = useCallback(async () => {
    if (!ebayConfig.clientId) {
      setError('Please enter your eBay Client ID');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const response = await fetch('/api/ebay/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: ebayConfig.clientId,
          environment: ebayConfig.environment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initiate connection');
      }

      // Redirect to eBay authorization
      window.location.href = data.authUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect');
      setIsConnecting(false);
    }
  }, [ebayConfig.clientId, ebayConfig.environment]);

  const handleDisconnect = useCallback(() => {
    clearEbayTokens();
    setUploadResult(null);
  }, [clearEbayTokens]);

  const refreshTokenIfNeeded = async (): Promise<string | null> => {
    // Check if token is expired or about to expire (within 5 minutes)
    if (ebayConfig.tokenExpiry && ebayConfig.tokenExpiry > Date.now() + 300000) {
      return ebayConfig.accessToken;
    }

    if (!ebayConfig.refreshToken) {
      setError('Session expired. Please reconnect to eBay.');
      clearEbayTokens();
      return null;
    }

    try {
      const response = await fetch('/api/ebay/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refreshToken: ebayConfig.refreshToken,
          clientId: ebayConfig.clientId,
          clientSecret: ebayConfig.clientSecret,
          environment: ebayConfig.environment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refresh token');
      }

      setEbayConfig({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        tokenExpiry: Date.now() + (data.expiresIn * 1000),
      });

      return data.accessToken;
    } catch (err) {
      setError('Session expired. Please reconnect to eBay.');
      clearEbayTokens();
      return null;
    }
  };

  const validateBeforeUpload = useCallback((): boolean => {
    if (cards.length === 0) {
      setError('No cards to upload');
      return false;
    }

    const invalidCards = cards.filter(c => c.price < 0.99);
    if (invalidCards.length > 0) {
      setError(`${invalidCards.length} card(s) have prices below $0.99. Please fix before uploading.`);
      return false;
    }

    if (!config.gameType) {
      setError('Please select a game type before uploading.');
      return false;
    }

    return true;
  }, [cards, config.gameType]);

  const handleUploadBulk = useCallback(async () => {
    if (!validateBeforeUpload()) return;

    setIsUploading(true);
    setError(null);
    setUploadResult(null);
    setUploadProgress('Preparing bulk upload...');

    try {
      const accessToken = await refreshTokenIfNeeded();
      if (!accessToken) {
        setIsUploading(false);
        return;
      }

      setUploadProgress(`Uploading ${cards.length} cards as drafts...`);

      const response = await fetch('/api/ebay/bulk-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          environment: ebayConfig.environment,
          listing: {
            title: config.title,
            titleTemplate: config.titleTemplate,
            description: config.description,
            gameType: config.gameType,
            mainImageUrl: config.mainImageUrl,
            cards: cards.map(card => ({
              id: card.id,
              productName: card.productName,
              set: card.set,
              cardNumber: card.cardNumber,
              rarity: card.rarity,
              variance: card.variance,
              condition: card.condition,
              quantity: card.quantity,
              price: card.price,
              imageUrl: card.imageUrl,
            })),
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create draft listings');
      }

      setUploadResult({
        success: data.success,
        message: data.message,
        note: data.note,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload bulk drafts');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  }, [cards, config, ebayConfig, validateBeforeUpload, refreshTokenIfNeeded]);

  const handleUploadIndividual = useCallback(async () => {
    if (!validateBeforeUpload()) return;

    setIsUploading(true);
    setError(null);
    setUploadResult(null);

    try {
      const accessToken = await refreshTokenIfNeeded();
      if (!accessToken) {
        setIsUploading(false);
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        setUploadProgress(`Uploading card ${i + 1} of ${cards.length}...`);

        try {
          const response = await fetch('/api/ebay/create-draft', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accessToken,
              environment: ebayConfig.environment,
              listing: {
                title: config.title,
                description: config.description,
                gameType: config.gameType,
                mainImageUrl: config.mainImageUrl,
                cards: [{
                  id: card.id,
                  productName: card.productName,
                  set: card.set,
                  cardNumber: card.cardNumber,
                  rarity: card.rarity,
                  variance: card.variance,
                  condition: card.condition,
                  quantity: card.quantity,
                  price: card.price,
                  imageUrl: card.imageUrl,
                }],
              },
            }),
          });

          const data = await response.json();
          if (response.ok && data.success) {
            successCount++;
          } else {
            failCount++;
          }
        } catch {
          failCount++;
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      setUploadResult({
        success: successCount > 0,
        message: `Created ${successCount} draft listings${failCount > 0 ? ` (${failCount} failed)` : ''}`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload individual listings');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  }, [cards, config, ebayConfig, validateBeforeUpload, refreshTokenIfNeeded]);

  const handleUpload = useCallback(() => {
    if (uploadMode === 'bulk') {
      handleUploadBulk();
    } else {
      handleUploadIndividual();
    }
  }, [uploadMode, handleUploadBulk, handleUploadIndividual]);

  const environmentOptions = [
    { value: 'sandbox', label: 'Sandbox (Testing)' },
    { value: 'production', label: 'Production (Live)' },
  ];

  return (
    <Card padding="none" className={styles.card}>
      <CardHeader
        title="eBay Integration"
        subtitle="Upload listings directly to eBay as drafts"
        action={
          isConnected ? (
            <div className={styles.connectedBadge}>
              <Check size={14} />
              <span>Connected</span>
            </div>
          ) : null
        }
      />
      <CardContent>
        {error && (
          <div className={styles.error}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {uploadResult && (
          <div className={uploadResult.success ? styles.success : styles.error}>
            {uploadResult.success ? <Check size={16} /> : <AlertCircle size={16} />}
            <div className={styles.resultContent}>
              <span>{uploadResult.message}</span>
              {uploadResult.note && <span className={styles.resultNote}>{uploadResult.note}</span>}
            </div>
          </div>
        )}

        {!isConnected ? (
          <>
            <div className={styles.formGrid}>
              <Select
                label="Environment"
                options={environmentOptions}
                value={ebayConfig.environment}
                onChange={(e) => setEbayConfig({ environment: e.target.value as 'sandbox' | 'production' })}
              />

              <Input
                label="Client ID (App ID)"
                value={ebayConfig.clientId}
                onChange={(e) => setEbayConfig({ clientId: e.target.value })}
                placeholder="Enter your eBay Client ID"
              />

              <Input
                label="Client Secret (Cert ID)"
                type="password"
                value={ebayConfig.clientSecret}
                onChange={(e) => setEbayConfig({ clientSecret: e.target.value })}
                placeholder="Enter your eBay Client Secret"
              />
            </div>

            <div className={styles.actions}>
              <Button
                variant="primary"
                onClick={handleConnect}
                loading={isConnecting}
                disabled={!ebayConfig.clientId || !ebayConfig.clientSecret}
              >
                Connect to eBay
              </Button>

              <a
                href="https://developer.ebay.com/my/keys"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.helpLink}
              >
                <ExternalLink size={14} />
                <span>Get API keys from eBay Developer Program</span>
              </a>
            </div>
          </>
        ) : (
          <div className={styles.connectedActions}>
            <div className={styles.modeToggle}>
              <span className={styles.modeLabel}>Upload Mode:</span>
              <div className={styles.modeButtons}>
                <button
                  className={`${styles.modeButton} ${uploadMode === 'bulk' ? styles.modeButtonActive : ''}`}
                  onClick={() => setUploadMode('bulk')}
                  disabled={isUploading}
                >
                  <Layers size={14} />
                  <span>Bulk</span>
                </button>
                <button
                  className={`${styles.modeButton} ${uploadMode === 'individual' ? styles.modeButtonActive : ''}`}
                  onClick={() => setUploadMode('individual')}
                  disabled={isUploading}
                >
                  <List size={14} />
                  <span>Individual</span>
                </button>
              </div>
            </div>

            <p className={styles.modeDescription}>
              {uploadMode === 'bulk'
                ? 'Uploads all cards in batches (faster, recommended for large lists)'
                : 'Uploads cards one at a time (slower, better for debugging)'}
            </p>

            {isUploading && uploadProgress && (
              <p className={styles.uploadStatus}>{uploadProgress}</p>
            )}

            <Button
              variant="primary"
              size="lg"
              onClick={handleUpload}
              loading={isUploading}
              disabled={cards.length === 0 || !config.gameType}
            >
              <Upload size={20} />
              <span>Upload {cards.length} Cards as Drafts</span>
            </Button>

            <Button
              variant="ghost"
              onClick={handleDisconnect}
            >
              <LogOut size={16} />
              <span>Disconnect</span>
            </Button>

            <p className={styles.envNote}>
              Environment: {ebayConfig.environment === 'production' ? 'Production' : 'Sandbox'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
