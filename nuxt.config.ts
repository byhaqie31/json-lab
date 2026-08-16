export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',

  future: {
    compatibilityVersion: 4,
  },

  ssr: false,

  modules: ['@nuxt/fonts', '@nuxt/eslint'],

  // Components are organised by scope (editor/ viewer/ shell/ ui/).
  // pathPrefix: false keeps the filename as the component name, so
  // `viewer/TreeView.vue` stays <TreeView>, not <ViewerTreeView>.
  components: [{ path: '~/components', pathPrefix: false }],

  fonts: {
    families: [
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
      { name: 'Inter', provider: 'google', weights: [400, 500, 600] },
    ],
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [import('@tailwindcss/vite').then((m) => m.default())],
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
            '100% client-side JSON beautifier, validator, tree viewer, YAML converter, and path finder. Zero tracking, zero ads.',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
