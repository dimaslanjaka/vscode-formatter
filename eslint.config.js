import { defineConfig } from 'eslint/config';
import baseConfig from '@dimaslanjaka/eslint-base-config';
import globals from 'globals';

export default defineConfig([
  ...baseConfig,
  {
    languageOptions: {
      globals: globals.node
    }
  }
]);
