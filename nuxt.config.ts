export default defineNuxtConfig({
  modules: ['@tresjs/nuxt'],

  tres: {
    devtools: true,
  },

  typescript: {
    strict: true,
    typeCheck: false
  },

  compatibilityDate: '2025-01-07'
})
