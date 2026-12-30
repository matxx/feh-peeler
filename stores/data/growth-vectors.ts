import type { GrowthVectors } from '~/utils/types/units-stats'

export const useStoreDataGrowthVectors = defineStore(
  'data/growth-vectors',
  () => {
    const growthVectors = shallowRef<GrowthVectors>([])

    const { isLoading, isLoaded, load } = useData(
      'growth-vectors.json',
      'stores/data/growth-vectors/load',
      growthVectors,
    )

    return {
      isLoading,
      isLoaded,
      load,

      growthVectors,
    }
  },
)

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useStoreDataGrowthVectors, import.meta.hot),
  )
}
