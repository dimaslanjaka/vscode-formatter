import { defineConfig } from 'rollup';
import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';

const plugins = [
  nodeResolve({ extensions: ['.ts', '.js'] }),
  commonjs(),
  babel({
    babelHelpers: 'bundled',
    extensions: ['.ts'],
    presets: [
      ['@babel/preset-env', { targets: { node: '18' } }],
      ['@babel/preset-typescript', { isTSX: false, allExtensions: true }]
    ]
  })
];

const external = ['vscode'];

export default defineConfig([
  {
    input: 'src/extension.ts',
    output: { file: 'out/extension.mjs', format: 'esm', sourcemap: true },
    plugins,
    external
  },
  {
    input: 'src/extension.ts',
    output: { file: 'out/extension.cjs', format: 'cjs', sourcemap: true },
    plugins,
    external
  }
]);
