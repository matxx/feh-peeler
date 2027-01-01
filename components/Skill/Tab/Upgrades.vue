<template>
  <SkillList
    :show-owners="!SKILL_CATEGORIES_WITHOUT_OWNERS.includes(skill.category)"
    :skills="upgradesSorted"
    :tile-size="tileSize"
  />
</template>

<script setup lang="ts">
import orderBy from 'lodash-es/orderBy'

import {
  SKILL_CATEGORIES_WITHOUT_OWNERS,
  type ISkill,
} from '~/utils/types/skills'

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
