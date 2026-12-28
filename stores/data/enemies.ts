import type { RawEnemies } from 'feh-battle-simulator'

// what the maps of the game have and no hero has
// read by the battle engine only : see composables/useBattleEngine.ts
export const useStoreDataEnemies = defineStore('data/enemies', () => {
  // never changes once loaded
  const enemies = shallowRef<RawEnemies>()

  const { isLoading, isLoaded, load } = useData(
    'enemies.json',
    'stores/data/enemies/load',
    enemies,
  )

  return { isLoading, isLoaded, load, enemies }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreDataEnemies, import.meta.hot))
}
