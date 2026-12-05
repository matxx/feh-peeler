<template>
  <AppRenderOnceWhileActive :active="storeDataUnitsAvailabilities.isLoaded">
    <v-table
      hover
      density="compact"
      class="text-no-wrap"
    >
      <thead>
        <tr>
          <th class="border-b-lg" />
          <th class="border-b-lg">
            {{ t('unitsFodder.skillName') }}
          </th>
          <th class="border-b-lg">
            {{ t('skillsOwners.owners.equippedAt') }}
          </th>
          <th class="border-b-lg">
            {{ t('skillsOwners.owners.unlockAt') }}
          </th>
        </tr>
      </thead>

      <tbody>
        <template
          v-for="category in SKILL_CATEGORIES"
          :key="category"
        >
          <UnitSkillsRow
            v-for="(skill, index) in skillsByCategory[category]"
            :key="skill.id"
            :unit="unit"
            :category="category"
            :category-skills-count="skillsByCategory[category].length"
            :skill="skill"
            :index="index"
            :is-last-of-line="isLastOfLine(category, index)"
            :size="size"
          />
        </template>
      </tbody>
    </v-table>
  </AppRenderOnceWhileActive>
</template>

<script setup lang="ts">
import compact from 'lodash-es/compact'
import flatMap from 'lodash-es/flatMap'
import orderBy from 'lodash-es/orderBy'

import {
  SKILL_CATEGORIES,
  SKILL_WEAPON,
  type ISkill,
  type SkillCategory,
} from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'
import { groupBy, type GroupedBy } from '~/utils/functions/typeSafe'

const props = defineProps<{
  unit: IUnit
  size: number
}>()

const { t } = useI18n()

const storeDataSkills = useStoreDataSkills()
const storeDataSkillsUnits = useStoreDataSkillsUnits()
const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()

const availability = computed(
  () => storeDataUnitsAvailabilities.availabilitiesById[props.unit.id],
)
const unitSkills = computed(() =>
  compact(
    availability.value.skill_ids.map((id) => storeDataSkills.skillsById[id]),
  ),
)
// refined weapons are not in the unit skills
const refines = computed(() =>
  flatMap(unitSkills.value, (skill) =>
    skill.category === SKILL_WEAPON
      ? storeDataSkills.refinesByBaseId[skill.id] || []
      : [],
  ),
)
const skills = computed(() => [...unitSkills.value, ...refines.value])

const LINE_KEY_REFINE = 'refine'

// remixes add new lines of skills, identified by their addition date
// (original line first, with no addition date, refines last)
function lineKey(skill: ISkill) {
  if (skill.refine_kind) return LINE_KEY_REFINE

  return (
    storeDataSkillsUnits.bySkillIdByUnitId[props.unit.id]?.[skill.id]
      ?.addition_date || ''
  )
}

const skillsSorted = computed(() => orderBy(skills.value, [lineKey, 'tier']))
const skillsByCategory = computed<GroupedBy<SkillCategory, ISkill>>(() =>
  groupBy(skillsSorted.value, 'category'),
)

function isLastOfLine(category: SkillCategory, index: number) {
  const categorySkills = skillsByCategory.value[category]
  const next = categorySkills[index + 1]
  return !!next && lineKey(next) !== lineKey(categorySkills[index])
}
</script>
