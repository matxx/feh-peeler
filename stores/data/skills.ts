import last from 'lodash-es/last'
import keyBy from 'lodash-es/keyBy'
import sumBy from 'lodash-es/sumBy'
import sortBy from 'lodash-es/sortBy'
import filter from 'lodash-es/filter'
import compact from 'lodash-es/compact'

import {
  objectEntries,
  objectFromEntries,
  groupBy,
  type GroupedBy,
  type IndexedBy,
} from '~/utils/functions/typeSafe'
import {
  getSortableVersion,
  getTrimmedVersion,
  getPrevVersion,
  getNextVersion,
} from '~/utils/functions/sortableVersion'
import { mergeExtras, type Extras } from '~/utils/functions/mergeExtras'
import { getSortableName } from '~/utils/functions/skillSortingVector'

import type {
  SkillId,
  ISkillData,
  ISkill,
  ISkillTree,
  SkillCategory,
} from '~/utils/types/skills'
import type { IUnitInstance } from '~/utils/types/units'

export const useStoreDataSkills = defineStore('data/skills', () => {
  const skillsData = ref<ISkillData[]>([])
  const skillsExtras = ref<Extras<ISkillData>[]>([])

  const {
    isLoading,
    isLoaded,
    load: loadData,
  } = useData('skills.json', 'stores/data/skills/load', skillsData)
  const { load: loadExtras } = useData(
    'skills-extras.json',
    'stores/data/skills/loadExtras',
    skillsExtras,
  )
  async function load() {
    await Promise.all([loadData(), loadExtras()])
  }

  const storeDataAccents = useStoreDataAccents()

  const getNameForLink = (skill: ISkillData) => {
    if (!skill.refine_kind) return skill.name

    return `${skill.name} (${skill.refine_kind})`
  }

  const skills = computed<ISkill[]>(() =>
    storeDataAccents.isLoaded
      ? mergeExtras(skillsData.value, skillsExtras.value).map((skill) => ({
          ...skill,
          baseId: skill.base_id || skill.id,
          nameForLink: escapeName(getNameForLink(skill)),
          nameForSelect: skill.is_prf ? `[PRF] ${skill.name}` : skill.name,
          nameForSorting: getSortableName(skill.name),
          nameForFiltering: storeDataAccents.transliterate(skill.name),
          sortableVersion: getSortableVersion(skill.version || '0'),
        }))
      : [],
  )
  const allSkillIds = computed<SkillId[]>(() => skills.value.map((s) => s.id))

  const skillsTree = computed<ISkillTree[]>(() =>
    compact(
      filter(skills.value, (skill) => !skill.downgrade_ids).map((skill) =>
        recTree(skill),
      ),
    ),
  )
  function recTree(skill?: ISkill): ISkillTree | undefined {
    if (!skill) return

    return {
      id: skill.id,
      title: skill.name,
      skill,
      children: skill.upgrade_ids
        ? compact(
            skill.upgrade_ids.map((skillId) =>
              recTree(skillsById.value[skillId]),
            ),
          )
        : undefined,
    }
  }

  const skillsById = computed<IndexedBy<SkillId, ISkill>>(() =>
    keyBy(skills.value, 'id'),
  )
  const skillsByNameForLink = computed<IndexedBy<string, ISkill>>(() =>
    keyBy(skills.value, 'nameForLink'),
  )

  const sortedSkills = computed<ISkill[]>(() =>
    sortBy(skills.value, 'nameForSorting'),
  )
  const sortedSkillIds = computed<SkillId[]>(() =>
    sortedSkills.value.map((skill) => skill.id),
  )
  const sortedSkillsByCategory = computed<GroupedBy<SkillCategory, ISkill>>(
    () => groupBy(sortedSkills.value, 'category'),
  )
  const sortedSkillIdsByCategory = computed<GroupedBy<SkillCategory, SkillId>>(
    () =>
      objectFromEntries(
        objectEntries(sortedSkillsByCategory.value).map(
          ([category, skills]) => [category, skills.map((skill) => skill.id)],
        ),
      ),
  )

  function sumSP(unit: IUnitInstance) {
    return sumBy(
      compact(Object.values(unit.skillIds)).map((id) => skillsById.value[id]),
      'sp',
    )
  }

  const refines = computed<ISkill[]>(() =>
    filter(skills.value, (s) => !!s.refine_kind),
  )
  const refinesByBaseId = computed<GroupedBy<SkillId, ISkill>>(() =>
    groupBy(refines.value, 'baseId'),
  )
  // effect refine of a weapon (first one when there are several), or the weapon itself
  function refineOrSelf(skill: ISkill): ISkill {
    return refinesByBaseId.value[skill.id]?.[0] || skill
  }

  // refines are not in downgrade_ids/upgrade_ids :
  // a refine is an upgrade of its base weapon
  function downgradesOf(skill: ISkill): ISkill[] {
    const ids = skill.refine_kind ? [skill.baseId] : skill.downgrade_ids || []
    return compact(ids.map((id) => skillsById.value[id]))
  }
  function upgradesOf(skill: ISkill): ISkill[] {
    return [
      ...compact((skill.upgrade_ids || []).map((id) => skillsById.value[id])),
      ...(refinesByBaseId.value[skill.id] || []),
    ]
  }

  const currentVersion = computed(() =>
    skills.value.length === 0
      ? undefined
      : getTrimmedVersion(
          last(sortBy(skills.value.map((s) => s.sortableVersion)))!,
        ),
  )
  const currentVersions = computed(() =>
    currentVersion.value
      ? compact([
          getNextVersion(currentVersion.value),
          currentVersion.value,
          getPrevVersion(currentVersion.value),
        ])
      : [],
  )

  return {
    isLoading,
    isLoaded,
    load,

    skillsData,
    skillsExtras,
    skills,
    skillsById,
    skillsByNameForLink,
    skillsTree,

    allSkillIds,

    sortedSkills,
    sortedSkillIds,
    sortedSkillsByCategory,
    sortedSkillIdsByCategory,

    refinesByBaseId,
    refineOrSelf,
    downgradesOf,
    upgradesOf,

    sumSP,

    currentVersion,
    currentVersions,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStoreDataSkills, import.meta.hot))
}
