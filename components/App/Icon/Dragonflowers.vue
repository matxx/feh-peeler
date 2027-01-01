<template>
  <AppSpriteSheet
    sheet="Item_2"
    :frame="FRAMES[type]"
    :size="size"
    role="img"
    :aria-label="t(`global.assets.icons.alt.dragonflowers.${type}`)"
  />
</template>

<script setup lang="ts">
import {
  MOVE_I,
  MOVE_A,
  MOVE_C,
  MOVE_F,
  type MoveType,
} from '~/utils/types/moves'

const FRAMES: { [key in MoveType]: string } = {
  [MOVE_I]: 'Icon_Shinryu_Toho.png',
  [MOVE_A]: 'Icon_Shinryu_Heavy.png',
  [MOVE_C]: 'Icon_Shinryu_Knight.png',
  [MOVE_F]: 'Icon_Shinryu_Fly.png',
}

const { t } = useI18n()

defineProps<{
  type: MoveType
  size: number
}>()
</script>
