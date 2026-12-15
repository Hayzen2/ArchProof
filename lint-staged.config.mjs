// Checks only. No --write or --fix: an unformatted/invalid commit must fail.
export default {
  '**/*.{js,mjs,cjs,ts,mts,cts,vue,json,jsonc,md,mdx,yml,yaml,css,scss,html,java,xml}':
    'prettier --check',
  '**/*.MD': 'prettier --parser markdown --check',
  'apps/web/**/*.{js,mjs,cjs,ts,vue}': () => 'npm run lint:web',
  'apps/browser-runner/**/*.{js,mjs,cjs,ts}': () => 'npm run lint:browser',
  'packages/nuxt-analyzer/**/*.{js,mjs,cjs,ts}': () => 'npm run lint:analyzer',
  'apps/api/**/*.java': () => 'npm run lint:java',
  '{eslint.config.mjs,lint-staged.config.mjs}': () => 'npm run lint:root',
}
