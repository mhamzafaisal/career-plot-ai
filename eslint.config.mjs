import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals').map((entry) => {
    if (entry.files || (!entry.rules && !entry.plugins && !entry.languageOptions)) {
      return entry;
    }
    return {
      ...entry,
      files: ['**/*.{js,jsx,mjs,cjs}'],
    };
  }),
];

export default eslintConfig;
