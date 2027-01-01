<template>
  <AppSpriteSheet
    sheet="Item_2"
    :frame="
      ephemera ? 'Icon_PiecePaper_N_Red.png' : 'Icon_PiecePaper_N_Blue.png'
    "
    :grid="[10, 1]"
    :cell="[number, 0]"
    :width="width"
  />
</template>

<script setup lang="ts">
defineProps<{
  // digit, from 0 to 9
  number: number
  width: number
  ephemera?: boolean
}>()
</script>
