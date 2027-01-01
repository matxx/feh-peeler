<template>
  <span
    class="icon"
    :style="style"
  />
</template>

<script setup lang="ts">
import { numberToPx } from '~/utils/functions/numberToPx'
import type { HostedSprite } from '~/utils/types/hostedSprites'

/**
 * Displays an icon of a sprite sheet without .plist: hosted with the data, or built by us (orbs).
 * The sheets bundled in the app, which have a .plist, are displayed by AppSpriteSheet.
 */
const props = defineProps<{
  sprite: HostedSprite
  size: number
}>()

const style = computed(() => {
  const { url, sheetWidth, x, y, iconSize } = props.sprite
  const scale = props.size / iconSize

  return {
    width: numberToPx(props.size),
    height: numberToPx(props.size),
    backgroundImage: `url(${url})`,
    backgroundSize: numberToPx(sheetWidth * scale),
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
