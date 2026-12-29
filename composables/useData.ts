import * as Sentry from '@sentry/nuxt'

const DOMAIN = 'data.feh-peeler.com'

export default function useData(
  filename: string,
  locator: string,
  reference: Ref<any>, // eslint-disable-line @typescript-eslint/no-explicit-any
) {
  const { addToastWithGenericError } = useStoreSnackbar()
  const commitHash = useCommitHash()

  const isLoading = ref(false)
  const isLoaded = ref(false)

  let hasFailed = false
  let pending: Promise<void> | undefined

  // one request at a time, and a new one only after a failure
  async function load() {
    if (isLoaded.value && !hasFailed) return

    pending ??= fetchData().finally(() => {
      pending = undefined
    })
    return pending
  }

  async function fetchData() {
    isLoading.value = true
    hasFailed = false

    return $fetch(`https://${DOMAIN}/commits/${commitHash.value}/${filename}`)
      .then(
        async (result) => {
          // when response headers is "content-type: text/plain; charset=utf-8"
          // ex : raw.githubusercontent.com
          // reference.value = JSON.parse(result as string)

          // when response headers is "content-type: application/octet-stream"
          // ex : s3 upload without 'content-type'
          // reference.value = JSON.parse(await (result as Blob).text())

          // when response headers is "content-type: application/json"
          // ex : s3 upload with 'content-type'
          reference.value = result
        },
        (error) => {
          hasFailed = true
          addToastWithGenericError()
          Sentry.captureException(error, {
            tags: { locator },
          })
        },
      )
      .finally(() => {
        isLoaded.value = true
        isLoading.value = false
      })
  }

  return {
    isLoading,
    isLoaded,
    load,
  }
}
