<!-- icon of the Specials, everywhere but on the map -->
<template>
  <span class="special d-inline-flex align-center justify-center">
    <AppSpriteSheet
      sheet="Status"
      frame="Icon_Target.png"
      :size="size * SCALE"
    />
  </span>
</template>

<script setup lang="ts">
import { numberToPx } from '~/utils/functions/numberToPx'

// the drawing only takes half of its frame, the rest is its glow
const SCALE = 1.6

const props = withDefaults(defineProps<{ size?: number }>(), { size: 24 })

const sizePx = computed(() => numberToPx(props.size))
</script>

<style lang="scss" scoped>
.special {
  width: v-bind('sizePx');
  height: v-bind('sizePx');
}
</style>
