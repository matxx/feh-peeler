// Commit hash of the feh-data files to load, set during SSR by
// plugins/0.commit-hash.ts. Falls back to NUXT_PUBLIC_COMMIT_HASH (local dev,
// tests, or when the latest hash can't be read).
export default function useCommitHash() {
  const runtimeConfig = useRuntimeConfig()
  return useState<string>(
    'commit-hash',
    () => runtimeConfig.public.COMMIT_HASH as string,
  )
}
