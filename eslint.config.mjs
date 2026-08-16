import withNuxt from './.nuxt/eslint.config.mjs'
import prettier from 'eslint-config-prettier'

export default withNuxt(
  {
    rules: {
      // The brief forbids `any` and `@ts-ignore`; make that enforceable
      // rather than a convention nobody checks.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
      ],
      'vue/multi-word-component-names': 'off',
    },
  },
  prettier,
)
