import { Card } from '@/types';
import { parseCSV, detectCategory as detectCSVCategory } from './csvParser';
import { parseXLSX, detectCategory as detectXLSXCategory } from './xlsxParser';

export async function parseInventoryFile(file: File): Promise<Card[]> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'csv') {
    return parseCSV(file);
  }

  if (extension === 'xlsx' || extension === 'xls') {
    return parseXLSX(file);
  }

  throw new Error(`Unsupported file type: ${extension}`);
}

export async function detectCategoryFromFile(file: File): Promise<string | null> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'csv') {
    return detectCSVCategory(file);
  }

  if (extension === 'xlsx' || extension === 'xls') {
    return detectXLSXCategory(file);
  }

  return null;
}

export { parseCSV } from './csvParser';
export { parseXLSX } from './xlsxParser';
