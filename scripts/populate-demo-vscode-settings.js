import path from 'upath';
import fs from 'fs-extra';
import { parse } from 'jsonc-parser';

const override = {
  'VSCodeFormatter.phpToolFormatter': 'php-cs-fixer'
};
const demoSettingsPath = 'demo/.vscode/settings.json';
const projectSettingsPath = path.resolve('.vscode/settings.json');

const config = parse(fs.readFileSync(projectSettingsPath, 'utf-8'));
const buildConfig = Object.assign(config, override);
fs.outputFileSync(demoSettingsPath, JSON.stringify(buildConfig, null, 2));
