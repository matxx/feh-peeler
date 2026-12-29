import keyBy from 'lodash-es/keyBy'

import type { IndexedBy } from '~/utils/functions/typeSafe'
import type { SkillId, ISkillLinks } from '~/utils/types/skills'

export const useStoreDataSkillsLinks = defineStore('data/skills-links', () => {
  const links = ref<ISkillLinks[]>([])

  const { isLoading, isLoaded, load } = useData(
    'skills-links.json',
    'stores/data/skills-links/load',
    links,
  )

  const linksById = computed<IndexedBy<SkillId, ISkillLinks>>(() =>
    keyBy(links.value, 'id'),
  )

  return {
    isLoading,
    isLoaded,
    load,

    links,
    linksById,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useStoreDataSkillsLinks, import.meta.hot),
  )
}
