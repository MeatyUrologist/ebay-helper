import * as XLSX from 'xlsx';
import { Card, ListingConfig } from '@/types';

interface GeneratorOptions {
  cards: Card[];
  config: ListingConfig;
}

function generateTitle(card: Card, template: string): string {
  const safeTemplate = template || '{productName} - {variance} ( {cardNumber} )';
  return safeTemplate
    .replace('{productName}', card.productName || '')
    .replace('{set}', card.set || '')
    .replace('{cardNumber}', card.cardNumber || '')
    .replace('{rarity}', card.rarity || '')
    .replace('{condition}', card.condition || '')
    .replace('{variance}', card.variance || '');
}

function mapConditionToEbay(condition: string | undefined): string {
  if (!condition) return 'Near mint or better - (ID: 400010)';
  const normalizedCondition = condition.toLowerCase().trim();

  if (normalizedCondition.includes('mint') || normalizedCondition === 'nm') {
    return 'Near mint or better - (ID: 400010)';
  }
  if (normalizedCondition.includes('light') || normalizedCondition === 'lp') {
    return 'Lightly played - (ID: 400011)';
  }
  if (normalizedCondition.includes('moderate') || normalizedCondition === 'mp') {
    return 'Moderately played - (ID: 400012)';
  }
  if (normalizedCondition.includes('heavy') || normalizedCondition === 'hp' || normalizedCondition.includes('damaged')) {
    return 'Heavily played - (ID: 400013)';
  }

  return 'Near mint or better - (ID: 400010)';
}

// Column indices (0-based)
const COL = {
  A: 0,   // Action
  B: 1,   // Custom label (SKU)
  C: 2,   // Category ID
  D: 3,   // Category name
  E: 4,   // Title
  F: 5,   // Relationship
  G: 6,   // Relationship details
  K: 10,  // Start price
  L: 11,  // Quantity
  M: 12,  // Item photo URL
  O: 14,  // Condition ID
  S: 18,  // CD:Card Condition
  T: 19,  // Description
  U: 20,  // Format
  V: 21,  // Duration
  AQ: 42, // C:Game
  AR: 43, // C:Card Name
  AX: 49, // C:Set
  AY: 50, // C:Rarity
  BF: 57, // C:Card Number
};

export async function generateEbayXLSX({ cards, config }: GeneratorOptions): Promise<Blob> {
  // Fetch the template
  const response = await fetch('/template.xlsx');
  if (!response.ok) {
    throw new Error('Failed to load template');
  }

  const templateBuffer = await response.arrayBuffer();
  const workbook = XLSX.read(templateBuffer, { type: 'array' });

  // Get the Listings sheet
  const listingsSheet = workbook.Sheets['Listings'];
  if (!listingsSheet) {
    throw new Error('Listings sheet not found in template');
  }

  // Generate titles for all cards
  const cardTitles = cards.map((card) => generateTitle(card, config.titleTemplate));

  // Row 5 is the parent listing (index 4 in 0-based)
  const parentRow = 5;

  // Column A (Action) - only "Add" in row 5
  setCellValue(listingsSheet, COL.A, parentRow, 'Add');

  // Column B (SKU) - category ID
  setCellValue(listingsSheet, COL.B, parentRow, '183454');

  // Column E (Title) - main listing title
  if (config.title) {
    setCellValue(listingsSheet, COL.E, parentRow, config.title);
  }

  // Column C (Category ID)
  setCellValue(listingsSheet, COL.C, parentRow, 183454);

  // Column D (Category name)
  setCellValue(listingsSheet, COL.D, parentRow, '/Toys & Hobbies/Collectible Card Games/CCG Individual Cards');

  // Column G (Relationship details) - all card titles concatenated
  const allTitles = cardTitles.map((t) => `Card=${t}`).join(';');
  // For row 5, we need format: Card=Title1;Title2;Title3 (without Card= prefix on subsequent)
  const row5RelDetails = 'Card=' + cardTitles.join(';');
  setCellValue(listingsSheet, COL.G, parentRow, row5RelDetails);

  // Column L (Quantity) - 1 for parent
  setCellValue(listingsSheet, COL.L, parentRow, 1);

  // Column M (Item photo URL) - main image
  if (config.mainImageUrl && !config.mainImageUrl.startsWith('blob:')) {
    setCellValue(listingsSheet, COL.M, parentRow, config.mainImageUrl);
  }

  // Column O (Condition ID) - only for row 5
  setCellValue(listingsSheet, COL.O, parentRow, '4000-Ungraded');

  // Column S (Card Condition) - only for row 5
  const firstCardCondition = cards[0]?.condition || 'Near Mint';
  setCellValue(listingsSheet, COL.S, parentRow, mapConditionToEbay(firstCardCondition));

  // Column U (Format) - only for row 5
  setCellValue(listingsSheet, COL.U, parentRow, 'FixedPrice');

  // Column V (Duration) - only for row 5
  setCellValue(listingsSheet, COL.V, parentRow, 'GTC');

  // Column T (Description) - only for row 5
  if (config.description) {
    setCellValue(listingsSheet, COL.T, parentRow, config.description);
  }

  // Column AQ (C:Game) - only for row 5
  if (config.gameType) {
    setCellValue(listingsSheet, COL.AQ, parentRow, config.gameType);
  }

  // Now add variation rows starting from row 6
  cards.forEach((card, index) => {
    const rowIndex = parentRow + 1 + index; // Rows 6, 7, 8, ...
    const title = cardTitles[index];

    // Column E (Title)
    setCellValue(listingsSheet, COL.E, rowIndex, title);

    // Column F (Relationship) - "Variation" for all variation rows
    setCellValue(listingsSheet, COL.F, rowIndex, 'Variation');

    // Column G (Relationship details) - "Card={title}"
    setCellValue(listingsSheet, COL.G, rowIndex, `Card=${title}`);

    // Column K (Start price)
    setCellValue(listingsSheet, COL.K, rowIndex, card.price);

    // Column L (Quantity)
    setCellValue(listingsSheet, COL.L, rowIndex, card.quantity);

    // Column M (Item photo URL) - individual card image
    if (card.imageUrl && !card.imageUrl.startsWith('blob:')) {
      setCellValue(listingsSheet, COL.M, rowIndex, card.imageUrl);
    }
  });

  // Update the sheet range
  const endRow = parentRow + cards.length;
  listingsSheet['!ref'] = `A1:CE${endRow}`;

  // Generate the workbook
  const outputBuffer = XLSX.write(workbook, {
    type: 'array',
    bookType: 'xlsx',
  });

  return new Blob([outputBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

function setCellValue(
  sheet: XLSX.WorkSheet,
  col: number,
  row: number,
  value: string | number
): void {
  const cellRef = XLSX.utils.encode_cell({ c: col, r: row - 1 }); // row is 1-indexed in our code

  if (typeof value === 'number') {
    sheet[cellRef] = { t: 'n', v: value };
  } else {
    sheet[cellRef] = { t: 's', v: value };
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// CSV column headers for eBay File Exchange
const CSV_HEADERS = [
  '*Action(SiteID=US|Country=US|Currency=USD|Version=1193|CC=UTF-8)',
  'Custom label (SKU)',
  '*Category',
  'Title',
  'Relationship',
  'Relationship details',
  '*ConditionID',
  'CD:Card Condition - (ID: 40001)',
  '*Format',
  '*Duration',
  'Start price',
  '*Quantity',
  'PicURL',
  'Description',
  '*Location',
  '*ShippingService-1:Option',
  '*ShippingService-1:Cost',
  '*DispatchTimeMax',
  '*ReturnsAcceptedOption',
  '*C:Game',
  'C:Set',
  'C:Rarity',
  'C:Card Number',
];

function escapeCSV(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  // If contains comma, quote, or newline, wrap in quotes and escape quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateEbayCSV({ cards, config }: GeneratorOptions): Blob {
  const cardTitles = cards.map((card) => generateTitle(card, config.titleTemplate));
  const rows: string[][] = [];

  // Add header row
  rows.push(CSV_HEADERS);

  // Add parent row (the main listing)
  const parentRow = [
    'Add',                           // Action
    '183454',                         // Custom label (SKU)
    '183454',                         // Category
    config.title || cardTitles[0] || '', // Title
    '',                               // Relationship (empty for parent)
    'Card=' + cardTitles.join(';'),   // Relationship details
    '4000',                           // ConditionID (Ungraded)
    mapConditionToEbay(cards[0]?.condition), // Card Condition
    'FixedPrice',                     // Format
    'GTC',                            // Duration
    '',                               // Start price (empty for parent)
    '1',                              // Quantity
    config.mainImageUrl && !config.mainImageUrl.startsWith('blob:') ? config.mainImageUrl : '', // PicURL
    config.description || '',         // Description
    config.location || '',            // Location
    'USPSPriority',                   // ShippingService-1:Option
    '0',                              // ShippingService-1:Cost
    '1',                              // DispatchTimeMax
    'ReturnsNotAccepted',             // ReturnsAcceptedOption
    config.gameType || '',            // C:Game
    cards[0]?.set || '',              // C:Set
    cards[0]?.rarity || '',           // C:Rarity
    '',                               // C:Card Number
  ];
  rows.push(parentRow);

  // Add variation rows
  cards.forEach((card, index) => {
    const title = cardTitles[index];
    const variationRow = [
      '',                             // Action (empty for variations)
      '',                             // Custom label
      '',                             // Category
      title,                          // Title
      'Variation',                    // Relationship
      `Card=${title}`,                // Relationship details
      '',                             // ConditionID
      '',                             // Card Condition
      '',                             // Format
      '',                             // Duration
      card.price.toFixed(2),          // Start price
      String(card.quantity),          // Quantity
      card.imageUrl && !card.imageUrl.startsWith('blob:') ? `${title}=${card.imageUrl}` : '', // PicURL
      '',                             // Description
      '',                             // Location (empty for variations)
      '',                             // ShippingService-1:Option (empty for variations)
      '',                             // ShippingService-1:Cost (empty for variations)
      '',                             // DispatchTimeMax (empty for variations)
      '',                             // ReturnsAcceptedOption (empty for variations)
      '',                             // C:Game
      card.set || '',                 // C:Set
      card.rarity || '',              // C:Rarity
      card.cardNumber || '',          // C:Card Number
    ];
    rows.push(variationRow);
  });

  // Convert to CSV string
  const csvContent = rows
    .map(row => row.map(escapeCSV).join(','))
    .join('\r\n');

  return new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
}
