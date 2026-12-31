<!-- icon of the source of an event: a skill, a status or a trap -->
<template>
  <BattleSimTextOnHover
    v-if="skill"
    :text="skill.name"
    data-test="log-skill"
    @click="storeGlobals.showSkill(skill.id)"
  >
    <SkillImg
      :skill="skill"
      :size="24"
    />
  </BattleSimTextOnHover>
  <BattleSimTextOnHover
    v-else-if="compiled && category"
    :text="compiled.name"
    data-test="log-skill"
  >
    <SkillImgCategory
      :category="category"
      :size="24"
    />
  </BattleSimTextOnHover>
  <BattleSimStatus
    v-else-if="storeDataStatuses.statuses[id]"
    :name="id"
    :size="24"
  />
  <span v-else>{{ compiled?.name ?? id }}</span>
</template>

<script setup lang="ts">
import type { Database } from 'feh-battle-simulator'

import {
  SKILL_CATEGORIES,
  SKILL_DUO,
  SKILL_EMBLEM,
  SKILL_HARMONIZED,
  type SkillCategory,
  type SkillId,
} from '~/utils/types/skills'

const storeGlobals = useStoreGlobals()
const storeDataSkills = useStoreDataSkills()
const storeDataStatuses = useStoreDataStatuses()

const props = defineProps<{
  id: string
  database: Database
  // the engine has a single category for the Duo and Harmonized Skills
  isHarmonized?: boolean
}>()

const skill = computed(() => storeDataSkills.skillsById[props.id as SkillId])

// the Duo, Harmonized and Engage skills, those of the generic enemies
const compiled = computed(() => {
  if (skill.value) return undefined
  try {
    return props.database.skill(props.id)
  } catch {
    // a status or a trap: it only has a name
    return undefined
  }
})
const CATEGORIES: SkillCategory[] = [
  ...SKILL_CATEGORIES,
  SKILL_DUO,
  SKILL_EMBLEM,
]
const category = computed<SkillCategory | undefined>(() => {
  const slot = compiled.value?.slot
  if (slot === SKILL_DUO && props.isHarmonized) return SKILL_HARMONIZED
  return CATEGORIES.find((category) => category === slot)
})
</script>
