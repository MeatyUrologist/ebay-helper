import * as XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';
import { Card, InventoryRow } from '@/types';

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

function mapRowToInventory(row: { [key: string]: unknown }, headers: string[]): InventoryRow | null {
  const normalizedRow: { [key: string]: string } = {};

  headers.forEach((header) => {
    const normalizedHeader = normalizeHeader(header);
    const value = row[header];
    normalizedRow[normalizedHeader] = value !== null && value !== undefined ? String(value) : '';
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

export async function parseXLSX(file: File): Promise<Card[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        if (!data) {
          reject(new Error('Failed to read file'));
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to JSON with headers
        const jsonData = XLSX.utils.sheet_to_json<{ [key: string]: unknown }>(worksheet, {
          defval: '',
        });

        if (jsonData.length === 0) {
          resolve([]);
          return;
        }

        // Get headers from first row keys
        const headers = Object.keys(jsonData[0]);

        const cards: Card[] = [];
        for (const row of jsonData) {
          const inventory = mapRowToInventory(row, headers);
          if (inventory) {
            cards.push(inventoryToCard(inventory));
          }
        }

        resolve(cards);
      } catch (error) {
        reject(new Error(`Failed to parse XLSX: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
}

export async function detectCategory(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        if (!data) {
          resolve(null);
          return;
        }

        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const jsonData = XLSX.utils.sheet_to_json<{ [key: string]: unknown }>(worksheet, {
          defval: '',
          range: 0, // Only first data row
        });

        if (jsonData.length === 0) {
          resolve(null);
          return;
        }

        const row = jsonData[0];
        const headers = Object.keys(row);
        const normalizedRow: { [key: string]: string } = {};

        headers.forEach((header) => {
          const normalizedHeader = normalizeHeader(header);
          const value = row[header];
          normalizedRow[normalizedHeader] = value !== null && value !== undefined ? String(value) : '';
        });

        const category = normalizedRow['category'] || normalizedRow['game'] || null;
        resolve(category);
      } catch {
        resolve(null);
      }
    };

    reader.onerror = () => {
      resolve(null);
    };

    reader.readAsArrayBuffer(file);
  });
}
