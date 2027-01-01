<template>
  <AppHostedSprite
    :sprite="sprite"
    :size="size"
  />
</template>

<script setup lang="ts">
import { SORTED_WEAPON_COLORS, type WeaponColor } from '@/utils/types/weapons'
import type { HostedSprite } from '~/utils/types/hostedSprites'

// the 4 orbs on a row, in the order of SORTED_WEAPON_COLORS (built by bin/build_orbs.sh)
import ImgOrbs from '~/assets/icons/orbs.webp'

const ORB_SIZE = 96

const props = defineProps<{
  weaponType: WeaponColor
  size: number
}>()

const sprite = computed<HostedSprite>(() => ({
  url: ImgOrbs,
  sheetWidth: SORTED_WEAPON_COLORS.length * ORB_SIZE,
  x: SORTED_WEAPON_COLORS.indexOf(props.weaponType) * ORB_SIZE,
  y: 0,
  iconSize: ORB_SIZE,
}))
</script>
