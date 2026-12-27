import type { CompactSkillEffects } from 'feh-battle-simulator'

// read by the battle engine only : see composables/useBattleEngine.ts
export const useStoreDataSkillsEffects = defineStore(
  'data/skills-effects',
  () => {
    // never changes once loaded
    const effects = shallowRef<CompactSkillEffects>()

    const { isLoading, isLoaded, load } = useData(
      'skills-effects.json',
      'stores/data/skills-effects/load',
      effects,
    )

    return { isLoading, isLoaded, load, effects }
  },
)

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useStoreDataSkillsEffects, import.meta.hot),
  )
}
