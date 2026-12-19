import tailwindcss from '@tailwindcss/vite'
export default defineNuxtConfig({
  compatibilityDate: '2026-11-12',
  devtools: { enabled: false },
  typescript: { strict: true },
  experimental: {
    defaults: {
      nuxtLink: { prefetchOn: { visibility: false, interaction: true } },
    },
  },
  runtimeConfig: { public: { dataMode: 'mock', buildYear: new Date().getFullYear() } },
  css: [
    '@fontsource-variable/geist/index.css',
    '@fontsource/ibm-plex-mono/latin-400.css',
    '~/assets/workspace.css',
    '~/assets/dropdowns.css',
    '~/assets/runs.css',
  ],
  vite: {
    ssr: { noExternal: ['unctx'] },
    optimizeDeps: { include: ['lucide-vue-next'] },
    plugins: [tailwindcss()],
  },
  modules: ['@pinia/nuxt', '@nuxt/eslint'],
})
