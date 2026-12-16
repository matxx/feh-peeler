import countBy from 'lodash-es/countBy'
import sortBy from 'lodash-es/sortBy'

import { chunkMaxLength, type IndexedBy } from '~/utils/functions/typeSafe'
import { getSortableName } from '~/utils/functions/bannerSortingVector'
import type {
  IBannerData,
  IBanner,
  IBannerOccurrence,
} from '~/utils/types/banners'
import type { UnitId } from '~/utils/types/units'

export const useStoreDataBanners = defineStore('data/banners', () => {
  const storeDataUnits = useStoreDataUnits()

  const bannersData = ref<IBannerData[]>([])

  const { isLoading, isLoaded, load } = useData(
    'banners.json',
    'stores/data/banners/load',
    bannersData,
  )

  const countByBannerName = computed(() => countBy(bannersData.value, 'name'))
  // some banners with the same name start in the same month
  // (ex: 2 "Focus: Tempest Trials" every december) : they need the day too
  const countByBannerNameAndMonth = computed(() =>
    countBy(bannersData.value, bannerNameAndMonth),
  )

  const banners = computed<IBanner[]>(() =>
    sortBy(
      bannersData.value.map((banner) => ({
        ...banner,
        nameForSorting: getSortableName(banner.name),
        nameForSelect: nameForSelect(banner),
      })),
      ['nameForSorting', 'start_time'],
    ),
  )

  function bannerNameAndMonth(banner: IBannerData) {
    return `${banner.name} ${banner.start_time.slice(0, 7)}`
  }

  function nameForSelect(banner: IBannerData) {
    if ((countByBannerName.value[banner.name] || 0) <= 1) return banner.name

    const date =
      (countByBannerNameAndMonth.value[bannerNameAndMonth(banner)] || 0) > 1
        ? banner.start_time.slice(0, 10)
        : banner.start_time.slice(0, 7)
    return `${banner.name} (${date})`
  }

  const selectedBanner = ref<IBanner>()
  const selectedBannerUnitIds = computed(
    () => selectedBanner.value?.unit_ids || [],
  )
  const selectedBannerUnits = computed(() =>
    selectedBannerUnitIds.value.map((id) => storeDataUnits.unitsById[id]),
  )
  const selectedBannerUnitsLines = computed(() =>
    chunkMaxLength(
      sortBy(selectedBannerUnits.value, 'sortableWeaponColor'),
      4,
    ).map((line, index) => ({
      id: index,
      units: line,
    })),
  )

  const bannerOccurrences = computed<IBannerOccurrence[]>(() =>
    banners.value.flatMap((banner) => [
      {
        banner,
        name: banner.name,
        start_time: banner.start_time,
        end_time: banner.end_time,
      },
      ...(banner.reruns || []).map((rerun) => ({
        banner,
        ...rerun,
        name: rerun.name || banner.name,
      })),
    ]),
  )

  const bannerOccurrencesByUnitId = computed<
    Partial<IndexedBy<UnitId, IBannerOccurrence[]>>
  >(() => {
    const result: Partial<IndexedBy<UnitId, IBannerOccurrence[]>> = {}
    bannerOccurrences.value.forEach((occurrence) =>
      occurrence.banner.unit_ids.forEach((unitId) => {
        ;(result[unitId] ||= []).push(occurrence)
      }),
    )
    return result
  })

  // occurrences of banners featuring at least one of the given units
  function bannerOccurrencesOfUnits(unitIds: UnitId[]) {
    const ids = new Set(unitIds)
    return bannerOccurrences.value.filter((occurrence) =>
      occurrence.banner.unit_ids.some((id) => ids.has(id)),
    )
  }

  return {
    isLoading,
    isLoaded,
    load,

    banners,
    countByBannerName,
    selectedBanner,
    selectedBannerUnitsLines,
    bannerOccurrencesByUnitId,
    bannerOccurrencesOfUnits,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreDataBanners, import.meta.hot))
}
