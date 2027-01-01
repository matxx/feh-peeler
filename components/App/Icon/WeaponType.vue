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
  <img
    v-else
    :src="image"
    :width="size"
    :height="size"
  />
</template>

<script setup lang="ts">
import type { ExtendedWeaponType } from '@/utils/types/weapons'
import * as WeaponTypes from '@/utils/types/weapons'
import {
  WEAPON_ICONS_GRID,
  getWeaponIconCell,
} from '~/utils/functions/weaponIcon'

import IconR from '@/assets/icons/weapon_types/red.png'
import IconB from '@/assets/icons/weapon_types/blue.png'
import IconG from '@/assets/icons/weapon_types/green.png'
import IconC from '@/assets/icons/weapon_types/colorless.png'

import IconAllSw from '@/assets/icons/weapon_types/all_sword.png'
import IconAllLa from '@/assets/icons/weapon_types/all_lance.png'
import IconAllAx from '@/assets/icons/weapon_types/all_axe.png'
import IconAllSt from '@/assets/icons/weapon_types/all_staff.png'
import IconAllBo from '@/assets/icons/weapon_types/all_bow.png'
import IconAllDa from '@/assets/icons/weapon_types/all_dagger.png'
import IconAllTo from '@/assets/icons/weapon_types/all_tome.png'
import IconAllBr from '@/assets/icons/weapon_types/all_breath.png'
import IconAllBe from '@/assets/icons/weapon_types/all_beast.png'

const props = defineProps<{
  weaponType: ExtendedWeaponType
  size: number
}>()

const cell = computed(() => getWeaponIconCell(props.weaponType))

// colors and families
const image = computed(() => {
  switch (props.weaponType) {
    case WeaponTypes.WEAPON_R:
      return IconR
    case WeaponTypes.WEAPON_B:
      return IconB
    case WeaponTypes.WEAPON_G:
      return IconG
    case WeaponTypes.WEAPON_C:
      return IconC

    case WeaponTypes.WEAPON_A_ME:
      return IconAllSw

    case WeaponTypes.WEAPON_A_SW:
      return IconAllSw
    case WeaponTypes.WEAPON_A_LA:
      return IconAllLa
    case WeaponTypes.WEAPON_A_AX:
      return IconAllAx
    case WeaponTypes.WEAPON_A_ST:
      return IconAllSt
    case WeaponTypes.WEAPON_A_BO:
      return IconAllBo
    case WeaponTypes.WEAPON_A_DA:
      return IconAllDa
    case WeaponTypes.WEAPON_A_TO:
      return IconAllTo
    case WeaponTypes.WEAPON_A_BR:
      return IconAllBr
    case WeaponTypes.WEAPON_A_BE:
      return IconAllBe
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
