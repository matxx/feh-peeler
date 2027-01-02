import type { IStatus } from '~/utils/types/statuses'

export const useStoreDataStatuses = defineStore('data/statuses', () => {
  // never changes once loaded
  const statuses = shallowRef<Record<string, IStatus>>({})

  const { isLoading, isLoaded, load } = useData(
    'statuses.json',
    'stores/data/statuses/load',
    statuses,
  )

  return { isLoading, isLoaded, load, statuses }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreDataStatuses, import.meta.hot))
}
