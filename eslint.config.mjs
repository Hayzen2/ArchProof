import js from '@eslint/js'
import globals from 'globals'

export default [
  {
    ignores: [
      'apps/**',
      'packages/**',
      '**/node_modules/**',
      '**/.nuxt/**',
      '**/.output/**',
      '**/target/**',
      '**/dist/**',
      '.github/modernize/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
]
