// eslint.config.js   или   eslint.config.mjs
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig } from 'eslint/config'; // ← вот это главное изменение
import globals from 'globals';
import prettierConfig from 'eslint-config-prettier';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

export default defineConfig([
  // Глобальные игноры (можно вынести в первый объект)
  {
    ignores: [
      'dist/**',
      'out/**',
      'node_modules/**',
      '**/*.d.ts',
      '*.config.{js,ts,mjs}',
      'coverage/**',
    ],
  },

  eslint.configs.recommended,

  ...tseslint.configs.recommended,
  ...(react.configs.flat?.recommended
    ? [react.configs.flat.recommended, react.configs.flat['jsx-runtime']]
    : [react.configs.recommended, react.configs['jsx-runtime']]),

  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn', // или 'error'
    },
  },

  reactRefresh.configs.recommended,

  {
    settings: {
      react: { version: 'detect' },
    },

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
      parser: tseslint.parser,
      parserOptions: {
        // project: true, // или './tsconfig.json'
        // project: './tsconfig.json', // или './tsconfig.json'
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },

    rules: {
      // Твои кастомные правила
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  prettierRecommended,
]);
