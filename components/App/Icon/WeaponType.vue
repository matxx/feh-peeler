<template>
  <AppSpriteSheet
    v-if="cell"
    sheet="Status"
    frame="Icon_Weapon.png"
    :grid="WEAPON_ICONS_GRID"
    :cell="cell"
    :size="size"
    class="icon"
  />
  <AppHostedSprite
    v-else-if="familySprite"
    :sprite="familySprite"
    :size="size"
  />
  <img
    v-else
    :src="image"
    :width="size"
    :height="size"
  />
</template>

<script setup lang="ts">
import {
  WEAPON_B,
  WEAPON_C,
  WEAPON_G,
  WEAPON_R,
  type ExtendedWeaponType,
} from '@/utils/types/weapons'
import {
  WEAPON_ICONS_GRID,
  getWeaponFamilyIcon,
  getWeaponIconCell,
} from '~/utils/functions/weaponIcon'

import IconR from '@/assets/icons/weapon_types/red.png'
import IconB from '@/assets/icons/weapon_types/blue.png'
import IconG from '@/assets/icons/weapon_types/green.png'
import IconC from '@/assets/icons/weapon_types/colorless.png'

const props = defineProps<{
  weaponType: ExtendedWeaponType
  size: number
}>()

const cell = computed(() => getWeaponIconCell(props.weaponType))
const familySprite = computed(() => getWeaponFamilyIcon(props.weaponType))

// colors
const image = computed(() => {
  switch (props.weaponType) {
    case WEAPON_R:
      return IconR
    case WEAPON_B:
      return IconB
    case WEAPON_G:
      return IconG
    case WEAPON_C:
      return IconC
  }

  return undefined
})
</script>

<style lang="scss" scoped>
// not the `d-inline-block` helper: its `!important` would break `v-show`
.icon {
  display: inline-block;
}
</style>
