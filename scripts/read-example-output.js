const XLSX = require('xlsx');
const path = require('path');

const outputPath = path.join(__dirname, '..', 'docs', 'example_output.xlsx');
const workbook = XLSX.readFile(outputPath);

const listingsSheet = workbook.Sheets['Listings'];

// Print rows 4-10 with specific columns
console.log('Example Output Structure:');
console.log('=========================\n');

const cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'K', 'L', 'M', 'O', 'S', 'U', 'V'];

// Header row (row 4)
console.log('Row 4 (Headers):');
cols.forEach(col => {
  const cell = listingsSheet[`${col}4`];
  console.log(`  ${col}4: ${cell?.v || '(empty)'}`);
});

// Data rows 5-10
for (let row = 5; row <= 10; row++) {
  console.log(`\nRow ${row}:`);
  cols.forEach(col => {
    const cell = listingsSheet[`${col}${row}`];
    if (cell?.v !== undefined && cell?.v !== '') {
      console.log(`  ${col}${row}: ${cell.v}`);
    }
  });
}

// Also check columns for Title (E), Relationship (F), Relationship details (G)
console.log('\n\nFull data for key columns:');
console.log('===========================\n');

for (let row = 4; row <= 10; row++) {
  const colE = listingsSheet[`E${row}`]?.v || '';
  const colF = listingsSheet[`F${row}`]?.v || '';
  const colG = listingsSheet[`G${row}`]?.v || '';
  console.log(`Row ${row}: Title="${colE}" | Relationship="${colF}" | RelDetails="${colG}"`);
}
