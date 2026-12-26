<template>
  <span
    class="icon"
    :style="style"
  />
</template>

<script setup lang="ts">
import { numberToPx } from '~/utils/functions/numberToPx'
import {
  SKILL_ICON_SIZE,
  SKILL_SHEET_SIZE,
  getSkillIconPosition,
} from '~/utils/functions/skillIcon'

/**
 * Displays the icon of a skill, from the Skill_Passive{N}.png sprite sheets (hosted with the data).
 *
 * <AppIconPassive :icon-id="skill.icon_id" :size="40" />
 */
const props = defineProps<{
  iconId: number
  size: number
}>()

const style = computed(() => {
  const { url, x, y } = getSkillIconPosition(props.iconId)
  const scale = props.size / SKILL_ICON_SIZE

  return {
    width: numberToPx(props.size),
    height: numberToPx(props.size),
    backgroundImage: `url(${url})`,
    backgroundSize: numberToPx(SKILL_SHEET_SIZE * scale),
    backgroundPosition: `${numberToPx(-x * scale)} ${numberToPx(-y * scale)}`,
  }
})
</script>

<style lang="scss" scoped>
// not the `d-inline-block` helper: its `!important` would break `v-show`
.icon {
  display: inline-block;
  flex-shrink: 0;
}
</style>
