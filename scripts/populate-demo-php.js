// Script to populate demo data

import fs from 'node:fs';
import path from 'node:path';
import { demoFolder } from './env.js';
import { writefile } from 'sbg-utility/dist/utils/index-exports';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const forLoopFile = path.join(demoFolder, 'ForLoop.php');
const ifElseFile = path.join(demoFolder, 'IfElse.php');

// Function to populate demo files
async function populateDemo() {
  const forLoopContent = `<?php
for ($i=0;$i<10;$i++){
echo $i;
}

$arr = [1,2,3,4,5];
for ($j=0;$j<count($arr);$j++){
echo $arr[$j];
}
foreach ($arr as $value){
echo $value;
}
?>`;

  const ifElseContent = `<?php
$number = 5;
if ($number > 0) {
echo "Positive";
} else {
echo "Non-positive";
}
?>`;

  writefile(forLoopFile, forLoopContent);
  writefile(ifElseFile, ifElseContent);

  // Copy PHAR files to demo/vendor/bin
  const vendorBin = path.join(demoFolder, 'vendor', 'bin');
  if (!fs.existsSync(vendorBin)) {
    fs.mkdirSync(vendorBin, { recursive: true });
  }

  const sourceVendorBin = path.join(__dirname, '..', 'vendor', 'bin');
  const phars = ['php-cs-fixer.phar', 'phpcbf.phar'];

  for (const phar of phars) {
    const src = path.join(sourceVendorBin, phar);
    const dest = path.join(vendorBin, phar);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`Copied ${phar} to demo/vendor/bin/`);
    } else {
      console.warn(`Source ${phar} not found, skipping copy.`);
    }
  }

  console.log('Demo files populated successfully.');
}

populateDemo().catch(console.error);
