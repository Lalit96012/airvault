import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';
import security from 'eslint-plugin-security';

export default [
  { ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**'] },
  js.configs.recommended,
  {
    files: ['packages/**/*.{js,jsx}', 'apps/**/*.{js,jsx}'],
    ...react.configs.flat.recommended,
    languageOptions: { globals: { ...globals.browser, ...globals.vitest } },
    settings: { react: { version: 'detect' } },
  },
  {
    files: ['packages/**/*.{js,jsx}', 'apps/**/*.{js,jsx}'],
    ...react.configs.flat['jsx-runtime'],
  },
  {
    files: ['packages/**/*.{js,jsx}', 'apps/**/*.{js,jsx}'],
    plugins: { 'react-hooks': hooks },
    rules: { ...hooks.configs.recommended.rules, 'react/prop-types': 'off' },
  },
  {
    files: ['api/**/*.js', '**/vite.config.js', '**/tailwind.config.js', '**/postcss.config.js', 'eslint.config.js'],
    languageOptions: { globals: { ...globals.node, ...globals.vitest } },
  },
  { files: ['api/**/*.js'], ...security.configs.recommended },
];
