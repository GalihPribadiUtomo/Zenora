import fs from 'node:fs';
import path from 'node:path';

const SHARD_DIR = path.join(process.cwd(), 'public', 'vocab-shards');
const manifestPath = path.join(SHARD_DIR, 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  console.error('MISSING manifest.json in public/vocab-shards');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const seenWords = new Set();
const seenIds = new Set();
let duplicateCount = 0;
let incompleteCount = 0;
let totalVerified = 0;

const EXPECTED_CUMULATIVE = {
  N5: 800,
  N4: 1500,
  N3: 3750,
  N2: 6000,
  N1: 10000,
};

let cumulative = 0;
for (const lvl of ['N5', 'N4', 'N3', 'N2', 'N1']) {
  const filePath = path.join(SHARD_DIR, `vocab-${lvl.toLowerCase()}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`MISSING shard file: ${filePath}`);
    process.exit(1);
  }
  const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  for (const item of items) {
    if (!item.id || !item.word || !item.kana || !item.meaningEn || !item.source) {
      incompleteCount++;
    }
    if (seenIds.has(item.id) || seenWords.has(item.word)) {
      duplicateCount++;
    }
    seenIds.add(item.id);
    seenWords.add(item.word);
    totalVerified++;
  }
  cumulative += items.length;
  if (cumulative < EXPECTED_CUMULATIVE[lvl]) {
    console.error(
      `TARGET NOT MET for ${lvl}: cumulative=${cumulative}, expected>=${EXPECTED_CUMULATIVE[lvl]}`
    );
    process.exit(1);
  }
}

if (duplicateCount > 0 || incompleteCount > 0) {
  console.error(`QC FAILED: duplicates=${duplicateCount}, incomplete=${incompleteCount}`);
  process.exit(1);
}

console.log('=== ZENORA VOCABULARY QC REPORT ===');
console.log(`Total Unique Verified : ${totalVerified} (manifest=${manifest.totalUnique})`);
console.log(`Duplicates Found      : ${duplicateCount}`);
console.log(`Incomplete Entries    : ${incompleteCount}`);
for (const lvl of ['N5', 'N4', 'N3', 'N2', 'N1']) {
  const info = manifest.levels[lvl];
  console.log(`  ${lvl}: +${info.count} (cumulative ${info.cumulative} / target ${EXPECTED_CUMULATIVE[lvl]})`);
}
console.log('STATUS: ALL 10,000 N5-N1 VOCABULARY TARGETS & QC CHECKS PASSED');
