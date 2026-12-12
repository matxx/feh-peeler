<template>
  <div class="d-inline-block position-relative">
    <img
      :src="ImgPane"
      :width="frameSize"
      :height="frameSize"
      class="d-block"
    />
    <img
      :src="ImgFrame"
      :width="frameSize"
      :height="frameSize"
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
import ImgFrame from '~/assets/icons/catalog/frame.png'
import ImgPane from '~/assets/icons/catalog/pane.png'

withDefaults(
  defineProps<{
    frameSize?: number
  }>(),
  {
    frameSize: 90,
  },
)
</script>
