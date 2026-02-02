const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const templatePath = path.join(__dirname, '..', 'docs', 'template.xlsx');
const workbook = XLSX.readFile(templatePath);

// Extract game values from Aspects!F3:FP3
const aspectsSheet = workbook.Sheets['Aspects'];
const games = [];

// F is column 5 (0-indexed), FP is column 171 (0-indexed)
// Row 3 is index 2
for (let c = 5; c <= 171; c++) {
  const cell = aspectsSheet[XLSX.utils.encode_cell({ r: 2, c })];
  if (cell && cell.v) {
    games.push(cell.v);
  }
}

console.log('TCG Games found:', games.length);
console.log(JSON.stringify(games, null, 2));

// Also extract Rarity values from Aspects!F11:BJ11
const rarities = [];
for (let c = 5; c <= 61; c++) {
  const cell = aspectsSheet[XLSX.utils.encode_cell({ r: 10, c })];
  if (cell && cell.v) {
    rarities.push(cell.v);
  }
}
console.log('\nRarities found:', rarities.length);
console.log(JSON.stringify(rarities, null, 2));

// Extract headers from Listings sheet row 4
const listingsSheet = workbook.Sheets['Listings'];
const headers = [];
for (let c = 0; c <= 82; c++) {
  const cell = listingsSheet[XLSX.utils.encode_cell({ r: 3, c })];
  if (cell && cell.v) {
    headers.push({ col: c, name: cell.v });
  }
}
console.log('\nListings Headers:');
headers.forEach(h => console.log(`  Col ${h.col}: ${h.name}`));
