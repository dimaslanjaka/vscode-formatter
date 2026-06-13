import { writefile } from 'sbg-utility/dist/utils/index-exports';
import fs from 'fs-extra';
import path from 'upath';
import { fileURLToPath } from 'url';
import { demoFolder } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.dirname(__dirname);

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

  // Copy config files for phpcbf and php-cs-fixer
  const phpcsSrc = path.join(rootDir, 'phpcs.xml');
  const phpcsDest = path.join(demoFolder, 'phpcs.xml');
  if (fs.existsSync(phpcsSrc)) {
    fs.copySync(phpcsSrc, phpcsDest);
    console.log('Copied phpcs.xml to demo folder.');
  }

  const phpCsFixerSrc = path.join(rootDir, '.php-cs-fixer.dist.php');
  const phpCsFixerDest = path.join(demoFolder, '.php-cs-fixer.dist.php');
  if (fs.existsSync(phpCsFixerSrc)) {
    fs.copySync(phpCsFixerSrc, phpCsFixerDest);
    console.log('Copied .php-cs-fixer.dist.php to demo folder.');
  }

  console.log('Demo files populated successfully.');
}

populateDemo().catch(console.error);
