import flow from 'lodash-es/flow'
import some from 'lodash-es/some'
import every from 'lodash-es/every'
import filter from 'lodash-es/filter'
import orderBy from 'lodash-es/orderBy'

import { MINIMAL_TEXT_SEARCH_LENGTH } from '~/utils/constants'

import * as a from '~/utils/types/units-availabilities'
import {
  getDefaultUnitStatsMinMax,
  STATS,
  type IUnitStat,
} from '~/utils/types/units-stats'
import {
  GENERIC_SUMMON_POOL,
  SPECIAL_SUMMON_POOL,
  HEROIC_GRAILS,
  // NORMAL_DIVINE_CODES,
  // LIMITED_DIVINE_CODES,
  FOCUS_ONLY,
} from '~/utils/types/obfuscated-keys'

import {
  filterByName,
  type IUnit,
  type IUnitData,
  type UnitId,
} from '~/utils/types/units'
import { createFilters, type IFilters } from '~/utils/types/units-filters'
import {
  DATE_PERIOD_YEAR,
  type DatePeriod,
  type UnitGroupByField,
} from '~/utils/types/units-group-by'
import {
  SORT_NAME,
  SORT_VERSION,
  SORT_RATING,
  SORT_MOVE,
  SORT_WEAP,
  SORT_AVAILABILITY,
  SORT_STAT_HP,
  SORT_STAT_ATK,
  SORT_STAT_SPD,
  SORT_STAT_DEF,
  SORT_STAT_RES,
  SORT_ELEMENT,
  SORT_GAME,
  SORT_THEME,
  SORT_OWNED,
  SORT_RELEASE_DATE,
  SORT_REFINE_DATE,
  SORT_REMIX_DATE,
  SORT_DUEL_SCORE,
  SORT_CLASH_SCORE,
  SORT_NOTHING,
  DESC,
  createEmptySorters,
  type ISorter,
  type ISorters,
} from '~/utils/types/units-sorters'
import { SORTED_MOVE_TYPES_INDEXES } from '~/utils/types/moves'
import { GAME_ICON_INDEXES } from '~/utils/types/games'
import { SORTED_WEAPON_TYPES_INDEXES } from '~/utils/types/weapons'
import { objectEntries, type IndexedBy } from '~/utils/functions/typeSafe'
import { filterBoolean } from '~/utils/functions/filterBoolean'
import { emptyNumberLast, emptyStringLast } from '~/utils/functions/emptyLast'
import type { SkillCategory, SkillId } from '~/utils/types/skills'
import {
  isValidVersionRangeInput,
  getSortableVersionRangeMin,
  getSortableVersionRangeMax,
} from '~/utils/functions/sortableVersion'

function filterName(u: IUnit, r?: RegExp) {
  if (!r) return true

  return filterByName(u, r)
}

function filterMoveType(filters: IFilters, u: IUnit) {
  if (filters.moves.size === 0) return true

  return filters.moves.has(u.move_type)
}

function filterWeaponType(filters: IFilters, u: IUnit) {
  if (filters.weapons.size === 0) return true

  return filters.weapons.has(u.weapon_type)
}

const filterRefresher = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isRefresher, u.is_refresher)
const filterResplendent = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.hasResplendent, u.has_respl)
const filterBrave = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isBrave, u.is_brave)
const filterIsFallen = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isFallen, u.is_fallen)
const filterIsStory = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isStory, u.is_story)
const filterIsTT = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isTT, u.is_tt)
const filterIsGHB = (filters: IFilters, u: IUnit) =>
  filterBoolean(filters.isGHB, u.is_ghb)

const filterOwnedUnit = (
  filters: IFilters,
  u: IUnit,
  ownedUnitIds: Set<UnitId>,
) => filterBoolean(filters.isOwned, ownedUnitIds.has(u.id))

function filterVersionRange(filters: IFilters, u: IUnit) {
  const [min, max] = filters.versionRange

  if (min && isValidVersionRangeInput(min)) {
    if (u.sortableVersion < getSortableVersionRangeMin(min)) return false
  }
  if (max && isValidVersionRangeInput(max)) {
    if (u.sortableVersion > getSortableVersionRangeMax(max)) return false
  }

  return true
}

function filterStats(
  filters: IFilters,
  u: IUnit,
  statById: IndexedBy<UnitId, IUnitStat>,
) {
  if (u.bst < filters.stats.bst[0]) return false
  if (u.bst > filters.stats.bst[1]) return false

  const stats = statById[u.id]
  if (!stats) return false

  return every(STATS, (stat) => {
    if (stats[`level40_${stat}`] < filters.stats[stat][0]) return false
    if (stats[`level40_${stat}`] > filters.stats[stat][1]) return false

    return true
  })
}

function filterAvailability(
  filters: IFilters,
  u: IUnit,
  availabilitiesById: IndexedBy<UnitId, a.IUnitAvailability>,
) {
  if (filters.availabilities.size === 0) return true

  const availability = availabilitiesById[u.id]
  if (!availability) return false

  // if (
  //   availability.is_in[HEROIC_GRAILS] &&
  //   filters.availabilities.has(a.U_AV_HEROIC_GRAILS)
  // ) {
  //   return true
  // }
  if (availability.is_in[HEROIC_GRAILS]) {
    switch (availability.lowest_rarity[HEROIC_GRAILS]) {
      case 4:
        if (filters.availabilities.has(a.U_AV_HEROIC_GRAILS_4)) return true
        break
      case 5:
        if (filters.availabilities.has(a.U_AV_HEROIC_GRAILS_5)) return true
        break
    }
  }

  // if (
  //   availability.is_in[LIMITED_DIVINE_CODES] &&
  //   filters.availabilities.has(a.U_AV_LIMITED_DIVINE_CODES)
  // ) {
  //   return true
  // }
  // if (
  //   availability.is_in[NORMAL_DIVINE_CODES] &&
  //   filters.availabilities.has(a.U_AV_NORMAL_DIVINE_CODES)
  // ) {
  //   return true
  // }

  if (
    availability.is_in[FOCUS_ONLY] &&
    filters.availabilities.has(a.U_AV_LIMITED_HEROES)
  ) {
    return true
  }

  if (availability.is_in[GENERIC_SUMMON_POOL]) {
    switch (availability.lowest_rarity[GENERIC_SUMMON_POOL]) {
      case 3:
      case 4:
        if (filters.availabilities.has(a.U_AV_GENERIC_POOL_3_4)) return true
        break
      case 4.5:
        if (filters.availabilities.has(a.U_AV_GENERIC_POOL_45)) return true
        break
      case 5:
        if (filters.availabilities.has(a.U_AV_GENERIC_POOL_5)) return true
    }
  }

  if (availability.is_in[SPECIAL_SUMMON_POOL]) {
    switch (availability.lowest_rarity[SPECIAL_SUMMON_POOL]) {
      case 4:
        if (filters.availabilities.has(a.U_AV_SPECIAL_POOL_4)) return true
        break
      case 4.5:
        if (filters.availabilities.has(a.U_AV_SPECIAL_POOL_45)) return true
        break
      case 5:
        if (filters.availabilities.has(a.U_AV_SPECIAL_POOL_5)) return true
    }
  }

  return false
}

// https://stackoverflow.com/a/78061467/5032734
const f =
  <V, I, R>(func: (v: V, i: I) => R, i: I) =>
  (v: V) =>
    func(v, i)

export const useStoreUnitsFilters = defineStore('units-filters', () => {
  const storeDataConstants = useStoreDataConstants()
  const storeDataUnits = useStoreDataUnits()
  const storeDataUnitsStats = useStoreDataUnitsStats()
  const storeDataSkillsUnits = useStoreDataSkillsUnits()
  const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()
  const storeDataUnitsRatingsGame8 = useStoreDataUnitsRatingsGame8()
  const storeDataSkills = useStoreDataSkills()

  const { t } = useI18n()

  function getNewFilters() {
    return createFilters(
      getDefaultUnitStatsMinMax(storeDataConstants.constants),
    )
  }
  function resetFilters() {
    filters.value = getNewFilters()
  }

  const filters = ref<IFilters>(getNewFilters())
  const sorters = ref<ISorters>(createEmptySorters())
  const groupBy = ref<UnitGroupByField | null>(null)
  const groupByDatePeriod = ref<DatePeriod>(DATE_PERIOD_YEAR)

  const ownedUnitIds = ref<Set<UnitId>>(new Set())

  function $reset() {
    filters.value = getNewFilters()
    sorters.value = createEmptySorters()
    groupBy.value = null
    groupByDatePeriod.value = DATE_PERIOD_YEAR
  }

  const anyFilterActiveExceptName = computed(
    () =>
      filters.value.books.length > 0 ||
      filters.value.themes.length > 0 ||
      filters.value.games.size > 0 ||
      filters.value.genders.length > 0 ||
      filters.value.traits.size > 0 ||
      filters.value.moves.size > 0 ||
      filters.value.weapons.size > 0 ||
      filters.value.availabilities.size > 0 ||
      filters.value.isRefresher !== null ||
      filters.value.hasResplendent !== null ||
      filters.value.isOwned !== null ||
      filters.value.isBrave !== null ||
      filters.value.isFallen !== null ||
      filters.value.isStory !== null ||
      filters.value.isTT !== null ||
      filters.value.isGHB !== null ||
      filters.value.hasRefine !== null ||
      filters.value.hasRemix !== null ||
      some(
        objectEntries(filters.value.hasPrf),
        ([_cat, bool]) => bool !== null,
      ) ||
      !!filters.value.versionRange[0] ||
      !!filters.value.versionRange[1] ||
      some(
        objectEntries(filters.value.stats),
        ([stat, [min, max]]) =>
          min > storeDataConstants.defaulUnitStatsMinMax[stat][0] ||
          max < storeDataConstants.defaulUnitStatsMinMax[stat][1],
      ) ||
      false,
  )

  function hasPrf(unit: IUnitData, cat: SkillCategory) {
    if (!storeDataSkills.isLoaded) return false
    if (!storeDataSkillsUnits.isLoaded) return false

    return some(
      storeDataSkillsUnits.skillIdsOfUnit(unit.id),
      (skillId: SkillId) => {
        const skill = storeDataSkills.skillsById[skillId]
        return !!skill?.is_prf && skill.category === cat
      },
    )
  }

  function updateSorter([index, sorter]: [number, ISorter]) {
    if (!sorters.value) return

    sorters.value.fields[index] = sorter.field
    sorters.value.orders[index] = sorter.order
  }

  const searchNameText = computed(() => filters.value.name)
  const searchNameTextLength = computed(() =>
    searchNameText.value ? searchNameText.value.length : 0,
  )
  const searchNameCounter = computed(() =>
    searchNameTextLength.value <= MINIMAL_TEXT_SEARCH_LENGTH
      ? MINIMAL_TEXT_SEARCH_LENGTH
      : undefined,
  )
  const searchNameIsActive = computed(
    () => searchNameTextLength.value >= MINIMAL_TEXT_SEARCH_LENGTH,
  )
  const { regexp: searchNameRegexp, errorMessages: searchNameErrorMessages } =
    useSearch(searchNameText)

  const filterUnits = (units: IUnit[]) =>
    flow(
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterName(
          u,
          searchNameIsActive.value ? searchNameRegexp.value : undefined,
        ),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filters.value.books.length === 0
          ? true
          : filters.value.books.includes(u.book),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filters.value.themes.length === 0
          ? true
          : !u.theme
            ? false
            : filters.value.themes.includes(u.theme),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filters.value.games.size === 0
          ? true
          : some(u.gamesSorted, (game) =>
              filters.value.games.has(GAME_ICON_INDEXES[game]!),
            ),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filters.value.genders.length === 0
          ? true
          : filters.value.genders.includes(u.gender),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterAvailability(
          filters.value,
          u,
          storeDataUnitsAvailabilities.availabilitiesById,
        ),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => {
        if (filters.value.traits.size === 0) return true

        return some(Array.from(filters.value.traits), (trait) => {
          if (u[trait]) return true
        })
      }),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => {
        if (filters.value.elements.size === 0) return true

        return some(
          Array.from(filters.value.elements),
          (element) => u.element === element,
        )
      }),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterRefresher(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterResplendent(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterBrave(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterIsFallen(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterIsStory(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterIsTT(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterIsGHB(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterBoolean(filters.value.hasRefine, !!u.refine_date),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterBoolean(filters.value.hasRemix, !!u.remix_date),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterMoveType(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterWeaponType(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterStats(filters.value, u, storeDataUnitsStats.statsById),
      ),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) => filterVersionRange(filters.value, u)),
      // @ts-expect-error unsafe typings
      f(filter, (u: IUnit) =>
        filterOwnedUnit(filters.value, u, ownedUnitIds.value),
      ),

      ...objectEntries(filters.value.hasPrf).map(([cat, bool]) =>
        // @ts-expect-error unsafe typings
        f(filter, (u: IUnit) => {
          if (bool === null) return true

          return bool === hasPrf(u, cat)
        }),
      ),
    )(units)

  const updateUnitsFiltered = () => {
    unitsFiltered.value = filterUnits(storeDataUnits.units)
  }
  const { isUpdating, update: updateUnits } = useDebounce(updateUnitsFiltered, [
    [searchNameRegexp],
    [filters, { deep: true }],
    [() => storeDataUnits.units],
  ])

  function sort(units: IUnit[], sorters: ISorters) {
    return orderBy(
      units,
      sorters.fields.map((field, index) => {
        const order = sorters.orders[index]
        switch (field) {
          case SORT_NAME:
            return (unit: IUnit) => unit.nameForSorting
          case SORT_VERSION:
            return (unit: IUnit) => unit.sortableVersion
          case SORT_ELEMENT:
            return emptyNumberLast(order, (unit: IUnit) =>
              unit.element ? unit.sortableElement : undefined,
            )
          case SORT_GAME:
            // units without known game are last in both orders
            return order === DESC
              ? (unit: IUnit) => unit.sortableGameMax
              : (unit: IUnit) => unit.sortableGameMin
          case SORT_RATING:
            return emptyStringLast(
              order,
              (unit: IUnit) =>
                storeDataUnitsRatingsGame8.byId[unit.id]?.game8_rating,
            )
          case SORT_MOVE:
            return (unit: IUnit) => SORTED_MOVE_TYPES_INDEXES[unit.move_type]
          case SORT_WEAP:
            return (unit: IUnit) =>
              SORTED_WEAPON_TYPES_INDEXES[unit.weapon_type]
          case SORT_AVAILABILITY:
            return (unit: IUnit) =>
              storeDataUnitsAvailabilities.availabilitySortingValue(unit)
          case SORT_STAT_HP:
            return (unit: IUnit) =>
              storeDataUnitsStats.statsById[unit.id].level40_hp
          case SORT_STAT_ATK:
            return (unit: IUnit) =>
              storeDataUnitsStats.statsById[unit.id].level40_atk
          case SORT_STAT_SPD:
            return (unit: IUnit) =>
              storeDataUnitsStats.statsById[unit.id].level40_spd
          case SORT_STAT_DEF:
            return (unit: IUnit) =>
              storeDataUnitsStats.statsById[unit.id].level40_def
          case SORT_STAT_RES:
            return (unit: IUnit) =>
              storeDataUnitsStats.statsById[unit.id].level40_res
          case SORT_THEME:
            return emptyStringLast(order, (unit: IUnit) =>
              unit.theme ? t(`units.themes.${unit.theme}`) : undefined,
            )
          case SORT_OWNED:
            return (unit: IUnit) => ownedUnitIds.value.has(unit.id)
          case SORT_RELEASE_DATE:
          case SORT_REFINE_DATE:
          case SORT_REMIX_DATE:
            return emptyStringLast(order, (unit: IUnit) => unit[field])
          case SORT_DUEL_SCORE:
          case SORT_CLASH_SCORE:
            return emptyNumberLast(order, (unit: IUnit) => unit[field])
          case SORT_NOTHING:
            return () => 0
        }
        return field
      }),
      sorters.orders,
    )
  }

  const unitsFiltered = ref<IUnit[]>([])
  const unitsFilteredSorted = computed(() =>
    sort(unitsFiltered.value, sorters.value),
  )

  const unitsFilteredCount = computed(() => unitsFiltered.value.length)

  const setOwnedUnitIds = (value: Set<UnitId>) => {
    ownedUnitIds.value = value
  }

  return {
    $reset,

    filters,
    sorters,
    groupBy,
    groupByDatePeriod,

    resetFilters,

    isUpdating,
    anyFilterActiveExceptName,

    searchNameIsActive,
    searchNameCounter,
    searchNameErrorMessages,

    updateSorter,
    updateUnits,

    ownedUnitIds,
    setOwnedUnitIds,

    unitsFilteredSorted,
    unitsFilteredCount,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreUnitsFilters, import.meta.hot))
}
