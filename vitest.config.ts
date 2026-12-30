import { defineVitestConfig } from '@nuxt/test-utils/config'

// Pins test/support/loadProdData.ts to a fixed, immutable data snapshot,
// independent of whatever commit is live in production. NUXT_PUBLIC_ prefix
// required: this is Nitro's runtime override for runtimeConfig.public.COMMIT_HASH.
// Set directly on process.env (rather than test.env below) since
// @nuxt/test-utils boots the Nuxt app in a process test.env doesn't reach.
process.env.NUXT_PUBLIC_COMMIT_HASH ||=
  '65346aedee7f2fc292af5ed555e6aa99f5e3b445'

export default defineVitestConfig({
  test: {
    hookTimeout: 120000,
    testTimeout: 60000,
  },
})
