import * as Sentry from '@sentry/nuxt'
import type { CompactSkillEffects } from 'feh-battle-simulator'

// read by the battle engine only : see composables/useBattleEngine.ts
export const useStoreDataSkillsEffects = defineStore(
  'data/skills-effects',
  () => {
    // never changes once loaded
    const effects = shallowRef<CompactSkillEffects>()
    const isLoading = ref(false)
    const isLoaded = ref(false)

    async function load() {
      if (isLoaded.value) return

      isLoading.value = true
      try {
        effects.value = markRaw(
          await $fetch<CompactSkillEffects>('/skill-effects.min.json'),
        )
        isLoaded.value = true
      } catch (error) {
        useStoreSnackbar().addToastWithGenericError()
        Sentry.captureException(error, {
          tags: { locator: 'stores/data/skills-effects/load' },
        })
      } finally {
        isLoading.value = false
      }
    }

    return { isLoading, isLoaded, load, effects }
  },
)

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useStoreDataSkillsEffects, import.meta.hot),
  )
}
