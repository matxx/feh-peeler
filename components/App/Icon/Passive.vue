<template>
  <AppHostedSprite
    :sprite="getSkillIconPosition(iconId)"
    :size="size"
  />
</template>

<script setup lang="ts">
import { getSkillIconPosition } from '~/utils/functions/skillIcon'

/**
 * Displays the icon of a skill, from the Skill_Passive{N}.png sprite sheets (hosted with the data).
 *
 * <AppIconPassive :icon-id="skill.icon_id" :size="40" />
 */
defineProps<{
  iconId: number
  size: number
}>()
</script>
