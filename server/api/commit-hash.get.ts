// Commit hash of the feh-data files served by the app.
//
// feh-data's nightly workflow (bin/4_upload_and_update_hash_commit.sh)
// uploads the files of each new commit to commits/<hash>/ and then points
// commits/latest.json to it. Reading the hash here, rather than from a
// Cloudflare secret, means a data update needs no redeploy of the Worker.
//
// Cached for 5 minutes per Worker isolate. Errors are not cached: the caller
// (plugins/0.commit-hash.ts) then falls back to NUXT_PUBLIC_COMMIT_HASH.
//
// The lookup blocks SSR (stores load after it), so it is bounded: at most
// 2 attempts of 2 seconds each before the fallback kicks in.
const LATEST_URL = 'https://data.feh-peeler.com/commits/latest.json'

export default defineCachedEventHandler(
  async () => {
    const { commit_hash } = await $fetch<{ commit_hash: string }>(LATEST_URL, {
      timeout: 2000,
      retry: 1,
    })
    if (!/^[0-9a-f]{40}$/.test(commit_hash)) {
      throw new Error(`invalid commit hash in ${LATEST_URL}: ${commit_hash}`)
    }
    return commit_hash
  },
  { name: 'commit-hash', maxAge: 5 * 60 },
)
