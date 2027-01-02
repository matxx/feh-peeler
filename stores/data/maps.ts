import type { IGameMaps } from '~/utils/types/battle-simulator'

// the maps of the game: a large file, loaded when it is asked for
export const useStoreDataMaps = defineStore('data/maps', () => {
  // never changes once loaded
  const data = shallowRef<IGameMaps>()

  const {
    isLoading,
    isLoaded,
    load: loadOnce,
  } = useData('maps.json', 'stores/data/maps/load', data)

  async function load() {
    await loadOnce()
    // it can be tried again
    if (!data.value) isLoaded.value = false
  }

  return { isLoading, isLoaded, load, data }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreDataMaps, import.meta.hot))
}
