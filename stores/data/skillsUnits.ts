import type { ISkillUnit } from '@/utils/types/skillsUnits'
import { nestedKeyBy, type IndexedByBy } from '~/utils/functions/typeSafe'
import type { SkillId } from '~/utils/types/skills'
import type { UnitId } from '~/utils/types/units'

export const useStoreDataSkillsUnits = defineStore('data/skillsUnits', () => {
  const items = ref<ISkillUnit[]>([])

  const { isLoading, isLoaded, load } = useData(
    'skills_units.json',
    'stores/data/skillsUnits/load',
    items,
  )

  const bySkillIdByUnitId = computed<IndexedByBy<UnitId, SkillId, ISkillUnit>>(
    () => nestedKeyBy(items.value, ['unit_id', 'skill_id']),
  )
  const byUnitIdBySkillId = computed<IndexedByBy<SkillId, UnitId, ISkillUnit>>(
    () => nestedKeyBy(items.value, ['skill_id', 'unit_id']),
  )

  const skillIdsByUnitId = computed(() => {
    const res = new Map<UnitId, SkillId[]>()
    items.value.forEach(({ unit_id, skill_id }) => {
      const ids = res.get(unit_id)
      if (ids) ids.push(skill_id)
      else res.set(unit_id, [skill_id])
    })
    return res
  })
  const ownerIdsBySkillId = computed(() => {
    const res = new Map<SkillId, UnitId[]>()
    items.value.forEach(({ unit_id, skill_id }) => {
      const ids = res.get(skill_id)
      if (ids) ids.push(unit_id)
      else res.set(skill_id, [unit_id])
    })
    return res
  })

  // (without the refined weapons)
  const skillIdsOfUnit = (unitId: UnitId): SkillId[] =>
    skillIdsByUnitId.value.get(unitId) || []
  // refined weapons are not in skills_units: use the ID of their base weapon
  const ownerIdsOfSkill = (baseSkillId: SkillId): UnitId[] =>
    ownerIdsBySkillId.value.get(baseSkillId) || []

  return {
    isLoading,
    isLoaded,
    load,

    items,

    byUnitIdBySkillId,
    bySkillIdByUnitId,

    skillIdsOfUnit,
    ownerIdsOfSkill,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useStoreDataSkillsUnits, import.meta.hot),
  )
}
