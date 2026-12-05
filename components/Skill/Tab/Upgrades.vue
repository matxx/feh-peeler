<template>
  <SkillList
    :show-owners="skill.category !== SKILL_PASSIVE_S"
    :skills="upgradesSorted"
    :tile-size="tileSize"
  />
</template>

<script setup lang="ts">
import orderBy from 'lodash-es/orderBy'

import { SKILL_PASSIVE_S, type ISkill } from '~/utils/types/skills'

const storeDataSkills = useStoreDataSkills()

const props = defineProps<{
  skill: ISkill
  tileSize: number
}>()

const upgrades = computed(() => storeDataSkills.upgradesOf(props.skill))
const upgradesSorted = computed(() =>
  orderBy(upgrades.value, ['is_prf', 'release_date'], ['desc', 'desc']),
)
</script>
