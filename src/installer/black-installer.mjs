import fs from 'fs-extra';
import { arch, platform } from 'node:os';
import path from 'upath';
import { pipeline } from 'node:stream/promises';
import { log } from '../logs.mjs';

const VENDOR_DIR = path.join('vendor', 'bin');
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

async function ensureDir(dirPath) {
  try {
    await fs.ensureDir(dirPath);
  } catch {
    // dir exists
  }
}

async function downloadFile(url, dest) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.status} ${response.statusText}`);
  }

  const writeStream = fs.createWriteStream(dest);
  await pipeline(response.body, writeStream);

  if (process.platform !== 'win32') {
    await fs.chmod(dest, 0o755);
  }

  log(`Downloaded black to ${dest}`);
}

export async function blackInstaller(rootDir) {
  const { url, filename } = getBlackUrl();
  const vendorDir = path.join(rootDir, VENDOR_DIR);
  const destPath = path.join(vendorDir, filename);

  await ensureDir(vendorDir);
  await downloadFile(url, destPath);
}
