<template>
  <AppSpriteSheet
    sheet="Status"
    frame="Icon_Move.png"
    :grid="[SORTED_MOVE_TYPES.length, 1]"
    :cell="[SORTED_MOVE_TYPES_INDEXES[moveType], 0]"
    :size="size"
    class="icon"
  />
</template>

<script setup lang="ts">
import {
  SORTED_MOVE_TYPES,
  SORTED_MOVE_TYPES_INDEXES,
  type MoveType,
} from '@/utils/types/moves'

defineProps<{
  moveType: MoveType
  size: number
}>()
</script>

<style lang="scss" scoped>
// not the `d-inline-block` helper: its `!important` would break `v-show`
.icon {
  display: inline-block;
}
</style>
