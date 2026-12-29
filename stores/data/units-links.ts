import keyBy from 'lodash-es/keyBy'

import type { IndexedBy } from '~/utils/functions/typeSafe'
import type { UnitId, IUnitLinks } from '~/utils/types/units'

export const useStoreDataUnitsLinks = defineStore('data/units-links', () => {
  const links = ref<IUnitLinks[]>([])

  const { isLoading, isLoaded, load } = useData(
    'units-links.json',
    'stores/data/units-links/load',
    links,
  )

  const linksById = computed<IndexedBy<UnitId, IUnitLinks>>(() =>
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
    acceptHMRUpdate(useStoreDataUnitsLinks, import.meta.hot),
  )
}
