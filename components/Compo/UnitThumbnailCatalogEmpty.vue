<template>
  <div class="d-inline-block position-relative">
    <AppSpriteSheet
      sheet="MiniFace"
      :frame="pane"
      trimmed
      :size="frameSize"
    />
    <AppSpriteSheet
      sheet="MiniFace"
      :frame="frame"
      trimmed
      :size="frameSize"
      class="position-absolute top-0 left-0"
    />
    <div
      class="position-absolute top-0 left-0 w-100 h-100 d-flex align-center justify-center"
    >
      <img
        src="assets/icons/cross.png"
        :height="frameSize / 2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { getMiniFaceFrames } from '~/utils/functions/miniFaceFrames'

const { frame, pane } = getMiniFaceFrames()

withDefaults(
  defineProps<{
    frameSize?: number
  }>(),
  {
    frameSize: 90,
  },
)
</script>
