import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // UI architecture rules will be added in the Architecture Guardian milestone.
    'vue/multi-word-component-names': 'off',
  },
})
