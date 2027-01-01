<template>
  <!-- the orb has a glow around it in the sheet: the circle hides it -->
  <div
    class="d-inline-flex justify-center align-center overflow-hidden rounded-circle"
    :style="{ width: numberToPx(size), height: numberToPx(size) }"
  >
    <AppSpriteSheet
      sheet="Summon"
      :frame="FRAMES[weaponType]"
      :size="(size * FRAME_SIZE) / ORB_SIZE"
    />
  </div>
</template>

<script setup lang="ts">
import type { WeaponColor } from '@/utils/types/weapons'
import { WEAPON_R, WEAPON_B, WEAPON_G, WEAPON_C } from '@/utils/types/weapons'
import { numberToPx } from '~/utils/functions/numberToPx'

// size of the frames, and of the orb at their center
const FRAME_SIZE = 140
const ORB_SIZE = 86

const FRAMES: { [key in WeaponColor]: string } = {
  [WEAPON_R]: 'Stone_R.png',
  [WEAPON_B]: 'Stone_B.png',
  [WEAPON_G]: 'Stone_G.png',
  [WEAPON_C]: 'Stone_W.png',
}

defineProps<{
  weaponType: WeaponColor
  size: number
}>()
</script>
