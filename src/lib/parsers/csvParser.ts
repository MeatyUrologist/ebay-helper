import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import { Card, InventoryRow } from '@/types';

interface CSVRow {
  [key: string]: string;
}

function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function findValueByPartialKey(normalizedRow: { [key: string]: string }, partialKeys: string[]): string {
  // First try exact matches
  for (const key of partialKeys) {
    if (normalizedRow[key]) return normalizedRow[key];
  }
  // Then try partial matches (contains)
  const rowKeys = Object.keys(normalizedRow);
  for (const partialKey of partialKeys) {
    const foundKey = rowKeys.find(k => k.includes(partialKey));
    if (foundKey && normalizedRow[foundKey]) return normalizedRow[foundKey];
  }
  return '';
}

function mapRowToInventory(row: CSVRow): InventoryRow | null {
  const normalizedRow: { [key: string]: string } = {};
  Object.keys(row).forEach((key) => {
    normalizedRow[normalizeHeader(key)] = row[key];
  });

  const productName = findValueByPartialKey(normalizedRow, ['productname', 'name', 'cardname']);
  if (!productName) return null;

  return {
    portfolioName: findValueByPartialKey(normalizedRow, ['portfolioname', 'portfolio']),
    category: findValueByPartialKey(normalizedRow, ['category', 'game']),
    set: findValueByPartialKey(normalizedRow, ['set', 'setname']),
    productName,
    cardNumber: findValueByPartialKey(normalizedRow, ['cardnumber', 'number']),
    rarity: findValueByPartialKey(normalizedRow, ['rarity']),
    variance: findValueByPartialKey(normalizedRow, ['variance', 'variant']) || 'Normal',
    grade: findValueByPartialKey(normalizedRow, ['grade']) || 'Ungraded',
    cardCondition: findValueByPartialKey(normalizedRow, ['cardcondition', 'condition']) || 'Near Mint',
    averageCostPaid: parseFloat(findValueByPartialKey(normalizedRow, ['averagecostpaid', 'cost']) || '0') || 0,
    quantity: parseInt(findValueByPartialKey(normalizedRow, ['quantity', 'qty']) || '1', 10) || 1,
    marketPrice: parseFloat(findValueByPartialKey(normalizedRow, ['marketprice', 'price']) || '0') || 0,
    priceOverride: parseFloat(findValueByPartialKey(normalizedRow, ['priceoverride']) || '0') || 0,
    watchlist: findValueByPartialKey(normalizedRow, ['watchlist'])?.toLowerCase() === 'true',
    dateAdded: findValueByPartialKey(normalizedRow, ['dateadded', 'date']),
    notes: findValueByPartialKey(normalizedRow, ['notes']),
  };
}

function inventoryToCard(inventory: InventoryRow): Card {
  return {
    id: uuidv4(),
    productName: inventory.productName,
    set: inventory.set,
    cardNumber: inventory.cardNumber,
    rarity: inventory.rarity,
    variance: inventory.variance,
    condition: inventory.cardCondition,
    quantity: inventory.quantity,
    price: inventory.priceOverride > 0 ? inventory.priceOverride : inventory.marketPrice,
    imageUrl: null,
    imageFile: null,
    uploadStatus: 'pending',
    uploadProgress: 0,
  };
}

export function parseCSV(file: File): Promise<Card[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn('CSV parsing warnings:', results.errors);
        }

        const cards: Card[] = [];
        for (const row of results.data) {
          const inventory = mapRowToInventory(row);
          if (inventory) {
            cards.push(inventoryToCard(inventory));
          }
        }

        resolve(cards);
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      },
    });
  });
}

export function detectCategory(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    Papa.parse<CSVRow>(file, {
      header: true,
      preview: 1, // Only parse first row
      complete: (results) => {
        if (results.data.length === 0) {
          resolve(null);
          return;
        }

        const row = results.data[0];
        const normalizedRow: { [key: string]: string } = {};
        Object.keys(row).forEach((key) => {
          normalizedRow[normalizeHeader(key)] = row[key];
        });

        const category = normalizedRow['category'] || normalizedRow['game'] || null;
        resolve(category);
      },
      error: () => {
        resolve(null);
      },
    });
  });
}
