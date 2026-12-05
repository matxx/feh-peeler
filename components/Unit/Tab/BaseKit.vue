<template>
  <AppRenderOnceWhileActive :active="storeDataUnitsAvailabilities.isLoaded">
    <SkillCardDescription
      v-for="skill in skillsDisplayed"
      :key="skill.id"
      :skill="skill"
      :size="size"
    >
      <template
        v-if="additionLabel(skill)"
        #title-append
      >
        <v-chip
          v-tooltip="{ disabled: !mobile, text: additionLabel(skill) }"
          label
          size="small"
          class="ml-2"
        >
          {{ mobile ? 'R' : additionLabel(skill) }}
        </v-chip>
      </template>
    </SkillCardDescription>
  </AppRenderOnceWhileActive>
</template>

<script setup lang="ts">
import filter from 'lodash-es/filter'
import sortBy from 'lodash-es/sortBy'
import compact from 'lodash-es/compact'
import flatMap from 'lodash-es/flatMap'
import isEmpty from 'lodash-es/isEmpty'
import intersection from 'lodash-es/intersection'

import {
  SKILL_WEAPON,
  SORTED_SLOT_INDEXES,
  type ISkill,
} from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'

const props = defineProps<{
  unit: IUnit
  size: number
}>()

const { t } = useI18n()
const { mobile } = useDisplay()

const storeDataSkills = useStoreDataSkills()
const storeDataSkillsUnits = useStoreDataSkillsUnits()
const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()

const availability = computed(
  () => storeDataUnitsAvailabilities.availabilitiesById[props.unit.id],
)

const skills = computed(() =>
  compact(
    availability.value.skill_ids.map((id) => storeDataSkills.skillsById[id]),
  ),
)
const skillsMaxTier = computed<ISkill[]>(() =>
  filter(
    skills.value,
    (skill) =>
      !skill.upgrade_ids ||
      isEmpty(intersection(skill.upgrade_ids, availability.value.skill_ids)),
  ),
)
const skillsMaxTierSorted = computed<ISkill[]>(() =>
  sortBy(skillsMaxTier.value, (skill) => SORTED_SLOT_INDEXES[skill.category]),
)
const skillsDisplayed = computed<ISkill[]>(() =>
  flatMap(skillsMaxTierSorted.value, (skill) => {
    if (skill.category !== SKILL_WEAPON) return [skill]

    return storeDataSkills.refinesByBaseId[skill.id] || [skill]
  }),
)

// refined weapons are not in skills_units, but they have a refine kind
function additionLabel(skill: ISkill) {
  if (skill.category === SKILL_WEAPON) {
    return skill.refine_kind ? t('skills.show.refine') : undefined
  }

  return storeDataSkillsUnits.bySkillIdByUnitId[props.unit.id]?.[skill.id]
    ?.addition_date
    ? t('skills.show.remix')
    : undefined
}
</script>
