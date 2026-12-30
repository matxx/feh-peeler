<template>
  <AppSpriteSheet
    v-tooltip="GAME_ICON_TITLES[index]"
    sheet="Status"
    frame="Icon_MiniUnit_Head.png"
    :grid="[GAME_ICONS_COUNT, 1]"
    :cell="[index, 0]"
    :size="size"
  />
</template>

<script setup lang="ts">
import { GAME_ICONS_COUNT, GAME_ICON_TITLES } from '~/utils/types/games'

defineProps<{
  index: number
  size: number
}>()
</script>
