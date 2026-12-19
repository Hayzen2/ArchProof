import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // UI architecture rules will be added in the Architecture Guardian milestone.
    'vue/multi-word-component-names': 'off',
    // Enforce Prettier's Vue syntax for HTML void elements in both checks.
    'vue/html-self-closing': ['error', { html: { void: 'always' } }],
  },
})
