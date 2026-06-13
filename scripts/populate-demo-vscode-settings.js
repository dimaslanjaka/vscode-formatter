import path from 'upath';
import fs from 'fs-extra';
import { parse } from 'jsonc-parser';

const override = {
  'VSCodeFormatter.phpcbfPath': './vendor/bin/phpcbf',
  'VSCodeFormatter.phpCsFixerPath': '${workspaceFolder}/vendor/bin/php-cs-fixer',
  'VSCodeFormatter.phpToolFormatter': 'php-cs-fixer'
};
const demoSettingsPath = 'demo/.vscode/settings.json';
const projectSettingsPath = '.vscode/settings.json';

const config = parse(fs.readFileSync(projectSettingsPath, 'utf-8'));
const buildConfig = Object.assign(config, override);
fs.writeFileSync(demoSettingsPath, JSON.stringify(buildConfig, null, 2));
