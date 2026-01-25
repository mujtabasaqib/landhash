import * as readline from 'readline';
import fs from 'fs';
import path from 'path';

interface LandRecord {
  ownerName: string;
  fatherName: string;
  cnic: string;
  khasraNumber: string;
  khataNumber: string;
  area: string;
  landType: string;
  districtCode: string;
  tehsilCode: string;
  documentPath: string;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function collectLandData(): Promise<LandRecord> {
  console.log('\n=== Land Record Entry ===\n');
  
  const ownerName = await question('Owner Name: ');
  const fatherName = await question("Father's Name: ");
  const cnic = await question('CNIC (xxxxx-xxxxxxx-x): ');
  const khasraNumber = await question('Khasra Number: ');
  const khataNumber = await question('Khata Number: ');
  const area = await question('Area (in sq meters): ');
  
  console.log('\nLand Type Options: AGRICULTURAL, RESIDENTIAL, COMMERCIAL, INDUSTRIAL');
  const landType = await question('Land Type: ');
  
  const districtCode = await question('District Code: ');
  const tehsilCode = await question('Tehsil Code: ');
  const documentPath = await question('Document Path (optional, press Enter to skip): ');
  
  return {
    ownerName,
    fatherName,
    cnic,
    khasraNumber,
    khataNumber,
    area,
    landType: landType.toUpperCase(),
    districtCode,
    tehsilCode,
    documentPath: documentPath || 'N/A'
  };
}

function saveToCsv(record: LandRecord): void {
  const csvPath = path.join(__dirname, '../../data/land-records.csv');
  const dataDir = path.join(__dirname, '../../data');
  
  // Create data directory if doesn't exist
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  // Check if CSV exists
  const fileExists = fs.existsSync(csvPath);
  
  // Create header if new file
  if (!fileExists) {
    const header = 'ownerName,fatherName,cnic,khasraNumber,khataNumber,area,landType,districtCode,tehsilCode,documentPath\n';
    fs.writeFileSync(csvPath, header);
  }
  
  // Append record
  const row = `${record.ownerName},${record.fatherName},${record.cnic},${record.khasraNumber},${record.khataNumber},${record.area},${record.landType},${record.districtCode},${record.tehsilCode},${record.documentPath}\n`;
  fs.appendFileSync(csvPath, row);
  
  console.log('\n✓ Record saved to land-records.csv');
}

async function main() {
  let addMore = true;
  
  while (addMore) {
    const record = await collectLandData();
    
    // Display for confirmation
    console.log('\n--- Record Summary ---');
    console.log(JSON.stringify(record, null, 2));
    
    const confirm = await question('\nSave this record? (y/n): ');
    
    if (confirm.toLowerCase() === 'y') {
      saveToCsv(record);
    } else {
      console.log('Record discarded.');
    }
    
    const more = await question('\nAdd another record? (y/n): ');
    addMore = more.toLowerCase() === 'y';
  }
  
  console.log('\nDone!\n');
  rl.close();
}

main().catch(console.error);