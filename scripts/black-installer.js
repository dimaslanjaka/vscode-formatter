import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { platform, arch } from 'node:os';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const VENDOR_DIR = join(__dirname, '..', 'vendor', 'bin');
const BLACK_VERSION = '26.5.1';

function getBlackUrl() {
  const currentPlatform = platform();
  const currentArch = arch();

  const archMap = {
    x64: '',
    arm64: '-arm',
    arm: '-arm'
  };

  const platformMap = {
    win32: 'windows',
    linux: 'linux',
    darwin: 'mac'
  };

  const plat = platformMap[currentPlatform];
  if (!plat) {
    throw new Error(`Unsupported platform: ${currentPlatform}`);
  }

  const archSuffix = archMap[currentArch] || '';
  const extension = currentPlatform === 'win32' ? '.exe' : '';
  const filename = `black_${plat}${archSuffix}${extension}`;

  return {
    url: `https://github.com/psf/black/releases/download/${BLACK_VERSION}/${filename}`,
    filename: `black${extension}`
  };
}

async function ensureDir(path) {
  try {
    await mkdir(path, { recursive: true });
  } catch {
    // dir exists
  }
}

async function downloadFile(url, dest) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.status} ${response.statusText}`);
  }

  const writeStream = createWriteStream(dest);
  await pipeline(response.body, writeStream);

  const { chmod } = await import('node:fs/promises');
  if (process.platform !== 'win32') {
    await chmod(dest, 0o755);
  }

  console.log(`Downloaded black to ${dest}`);
}

async function main() {
  const { url, filename } = getBlackUrl();
  const destPath = join(VENDOR_DIR, filename);

  await ensureDir(VENDOR_DIR);
  await downloadFile(url, destPath);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
