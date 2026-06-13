import { writefile } from 'sbg-utility/dist/utils/index-exports';
import path from 'upath';
import { fileURLToPath } from 'url';
import { demoFolder } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

  console.log('Demo files populated successfully.');
}

populateDemo().catch(console.error);
