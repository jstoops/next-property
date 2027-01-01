import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const eslintConfig = [
  { ignores: ['.next/', 'coverage/', '_theme_files/'] },
  // ESLint skips .jsx files unless they're named
  { files: ['**/*.{js,jsx,mjs}'] },
  ...compat.extends('next/core-web-vitals'),
  {
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
    },
  },
  {
    files: ['__tests__/**', 'jest.*.js'],
    languageOptions: {
      globals: {
        afterAll: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        beforeEach: 'readonly',
        describe: 'readonly',
        expect: 'readonly',
        it: 'readonly',
        jest: 'readonly',
      },
    },
    rules: {
      // Stand-ins for components don't need a name
      'react/display-name': 'off',
    },
  },
];

export default eslintConfig;
