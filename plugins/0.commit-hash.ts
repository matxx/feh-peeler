import * as Sentry from '@sentry/nuxt'

// Resolves the feh-data commit hash once per request, before any data is
// loaded (plugins/1.init-stores.server.ts), and sends it to the client in the
// payload through useCommitHash().
export default defineNuxtPlugin(async () => {
  if (!import.meta.server) return

  const commitHash = useCommitHash()
  try {
    commitHash.value = await $fetch<string>('/api/commit-hash')
  } catch (error) {
    // keep the NUXT_PUBLIC_COMMIT_HASH fallback
    Sentry.captureException(error, { tags: { locator: 'commit-hash' } })
  }
})
