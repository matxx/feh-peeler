<template>
  <AppIconPassive
    v-if="
      skill.icon_id !== undefined && skill.icon_id !== GENERIC_WEAPON_ICON_ID
    "
    :icon-id="skill.icon_id"
    :size="size"
  />
  <!-- older data, without icon_id -->
  <img
    v-else-if="skill.image_url"
    :src="skill.image_url"
    :height="size"
    :width="size"
  />
  <AppIconWeaponType
    v-else-if="skill.weapon_type"
    :weapon-type="skill.weapon_type"
    :size="size"
  />
  <!-- duo, harmonized & emblem skills -->
  <SkillImgCategory
    v-else
    :category="skill.category"
    :size="size"
  />
</template>

<script setup lang="ts">
import type { ISkill } from '@/utils/types/skills'
import { GENERIC_WEAPON_ICON_ID } from '~/utils/functions/skillIcon'

defineProps<{
  skill: ISkill
  size: number
}>()
</script>
