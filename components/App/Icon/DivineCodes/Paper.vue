<template>
  <AppSpriteSheet
    sheet="Item_2"
    :frame="ephemera ? 'Icon_PiecePaper_Red_L.png' : 'Icon_PiecePaper_L.png'"
    trimmed
    :width="width"
    :height="height"
  />
</template>

<script setup lang="ts">
defineProps<{
  width?: number
  height?: number
  ephemera?: boolean
}>()
</script>
