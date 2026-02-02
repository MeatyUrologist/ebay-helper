'use client';

import { useCallback } from 'react';
import { FileSpreadsheet, X } from 'lucide-react';
import { FileUpload, Button, Card, CardHeader, CardContent } from '@/components/ui';
import { useConverterStore } from '@/stores/converterStore';
import { parseInventoryFile, detectCategoryFromFile } from '@/lib/parsers';
import { mapInputCategoryToGame } from '@/lib/constants/tcgGames';
import styles from './InventoryUploader.module.css';

export function InventoryUploader() {
  const { cards, fileName, setCards, setFileName, clearCards, setConfig } = useConverterStore();

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      try {
        const parsedCards = await parseInventoryFile(file);
        setCards(parsedCards);
        setFileName(file.name);

        // Try to auto-detect the game type from the file
        const detectedCategory = await detectCategoryFromFile(file);
        if (detectedCategory) {
          const mappedGame = mapInputCategoryToGame(detectedCategory);
          if (mappedGame) {
            setConfig({ gameType: mappedGame });
          }
        }
      } catch (error) {
        console.error('Failed to parse file:', error);
        alert(
          error instanceof Error
            ? error.message
            : 'Failed to parse inventory file'
        );
      }
    },
    [setCards, setFileName, setConfig]
  );

  const handleClear = useCallback(() => {
    clearCards();
  }, [clearCards]);

  if (cards.length > 0 && fileName) {
    return (
      <Card padding="none" className={styles.card}>
        <CardHeader
          title="Inventory File"
          subtitle={`${cards.length} cards loaded`}
          action={
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <X size={16} />
              <span>Clear</span>
            </Button>
          }
        />
        <CardContent className={styles.fileInfo}>
          <div className={styles.fileIcon}>
            <FileSpreadsheet size={24} />
          </div>
          <div className={styles.fileDetails}>
            <span className={styles.fileName}>{fileName}</span>
            <span className={styles.fileStats}>
              {cards.length} card{cards.length !== 1 ? 's' : ''} ready for conversion
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card padding="none" className={styles.card}>
      <CardHeader
        title="Upload Inventory"
        subtitle="Import your TCG card inventory file"
      />
      <CardContent>
        <FileUpload
          onFilesSelected={handleFilesSelected}
          accept={{
            'text/csv': ['.csv'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            'application/vnd.ms-excel': ['.xls'],
          }}
          label="Drop your inventory file"
          subtitle="or click to browse"
        />
      </CardContent>
    </Card>
  );
}
