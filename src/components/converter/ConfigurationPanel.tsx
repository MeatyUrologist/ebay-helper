'use client';

import { useCallback, useMemo } from 'react';
import { ExternalLink, Key } from 'lucide-react';
import { Card, CardHeader, CardContent, Input, Textarea, Select } from '@/components/ui';
import { useConverterStore } from '@/stores/converterStore';
import { TCG_GAMES } from '@/lib/constants/tcgGames';
import styles from './ConfigurationPanel.module.css';

export function ConfigurationPanel() {
  const { config, setConfig } = useConverterStore();

  const gameOptions = useMemo(
    () =>
      TCG_GAMES.map((game) => ({
        value: game.value,
        label: game.label,
      })),
    []
  );

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setConfig({ title: e.target.value });
    },
    [setConfig]
  );

  const handleTitleTemplateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setConfig({ titleTemplate: e.target.value });
    },
    [setConfig]
  );

  const handleDescriptionChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setConfig({ description: e.target.value });
    },
    [setConfig]
  );

  const handleGameChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setConfig({ gameType: e.target.value });
    },
    [setConfig]
  );

  const handleApiKeyChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setConfig({ imgbbApiKey: e.target.value });
    },
    [setConfig]
  );

  const handleLocationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setConfig({ location: e.target.value });
    },
    [setConfig]
  );

  return (
    <Card padding="none" className={styles.card}>
      <CardHeader
        title="Listing Configuration"
        subtitle="Configure how your cards will be listed on eBay"
      />
      <CardContent>
        <div className={styles.formGrid}>
          <Select
            label="Game Type"
            options={gameOptions}
            value={config.gameType}
            onChange={handleGameChange}
            placeholder="Select a game..."
            required
          />

          <Input
            label="Card Title Template"
            value={config.titleTemplate}
            onChange={handleTitleTemplateChange}
            placeholder="{productName} - {variance} ( {cardNumber} )"
            hint="Use {productName}, {variance}, {cardNumber}, {set}, {rarity}"
          />
        </div>

        <Input
          label="Title"
          value={config.title}
          onChange={handleTitleChange}
          placeholder="Enter listing title..."
          hint="Main title for the eBay listing (cell E5)"
        />

        <Textarea
          label="Description"
          value={config.description}
          onChange={handleDescriptionChange}
          placeholder="Enter listing description..."
          hint="This description will be used for all listings (cell T5)"
        />

        <Input
          label="Location"
          value={config.location}
          onChange={handleLocationChange}
          placeholder="City, State or ZIP code"
          hint="Required - Your item location (e.g., 'Los Angeles, CA' or '90210')"
          required
        />

        <div className={styles.apiKeySection}>
          <Input
            label="ImgBB API Key"
            type="password"
            value={config.imgbbApiKey}
            onChange={handleApiKeyChange}
            placeholder="Enter your ImgBB API key"
            icon={<Key size={16} />}
            hint="Required for automatic image hosting"
          />
          <a
            href="https://api.imgbb.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.apiKeyLink}
          >
            <ExternalLink size={14} />
            <span>Get a free API key from imgbb.com</span>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
