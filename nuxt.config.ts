export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',

  future: {
    compatibilityVersion: 4,
  },

  ssr: false,

  modules: ['@nuxt/fonts'],

  fonts: {
    families: [
      { name: 'JetBrains Mono', provider: 'google' },
      { name: 'Inter', provider: 'google' },
    ],
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [
      import('@tailwindcss/vite').then((m) => m.default()),
    ],
  },

  app: {
    head: {
      title: 'JSONLab — Developer-First JSON Toolkit',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            '100% client-side JSON beautifier, validator, tree viewer, and path finder. Zero tracking, zero ads.',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
