import { mkdir, readdir, rename } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');
const releaseDir = join(rootDir, 'release');

async function moveVsixToRelease() {
  try {
    // Ensure release directory exists
    await mkdir(releaseDir, { recursive: true });

    // Find .vsix files in root
    const files = await readdir(rootDir);
    const vsixFiles = files.filter((file) => file.endsWith('.vsix'));

    if (vsixFiles.length === 0) {
      console.log('No .vsix files found in root directory');
      return;
    }

    // Move each .vsix file to release/
    for (const vsixFile of vsixFiles) {
      const sourcePath = join(rootDir, vsixFile);
      const destPath = join(releaseDir, vsixFile);

      await rename(sourcePath, destPath);
      console.log(`Moved ${vsixFile} → release/`);
    }

    console.log(`✓ ${vsixFiles.length} file(s) moved to release/`);
  } catch (error) {
    console.error('Error moving .vsix files:', error);
    process.exit(1);
  }
}

moveVsixToRelease();
