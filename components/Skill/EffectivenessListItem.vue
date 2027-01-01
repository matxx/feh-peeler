<template>
  <div class="d-flex">
    <AppIconMoveType
      v-if="moveType"
      :move-type="moveType"
      :size="size"
    />
    <AppIconWeaponType
      v-for="weaponType in weaponTypes"
      :key="weaponType"
      :weapon-type="weaponType"
      :size="size"
    />
  </div>
</template>

<script setup lang="ts">
import {
  EFF_INFANTRY,
  EFF_ARMORED,
  EFF_CAVALRY,
  EFF_FLYING,
  EFF_MELEE,
  EFF_C_BOW,
  EFF_MAGIC,
  EFF_BEAST,
  EFF_DRAGON,
  EFF_DRAGONSTONE,
  type Effectiveness,
} from '~/utils/types/skills'

import {
  MOVE_A,
  MOVE_C,
  MOVE_F,
  MOVE_I,
  type MoveType,
} from '~/utils/types/moves'
import {
  WEAPON_A_BE,
  WEAPON_A_BR,
  WEAPON_A_TO,
  WEAPON_B_LA,
  WEAPON_C_BO,
  WEAPON_G_AX,
  WEAPON_R_SW,
  type ExtendedWeaponType,
} from '~/utils/types/weapons'

const props = defineProps<{
  eff: Effectiveness
  size: number
}>()

const moveType = computed<MoveType | undefined>(() => {
  switch (props.eff) {
    case EFF_INFANTRY:
      return MOVE_I
    case EFF_ARMORED:
      return MOVE_A
    case EFF_CAVALRY:
      return MOVE_C
    case EFF_FLYING:
      return MOVE_F
  }

  return undefined
})

const weaponTypes = computed<ExtendedWeaponType[]>(() => {
  switch (props.eff) {
    case EFF_MELEE:
      return [WEAPON_R_SW, WEAPON_B_LA, WEAPON_G_AX]
    case EFF_C_BOW:
      return [WEAPON_C_BO]
    case EFF_MAGIC:
      return [WEAPON_A_TO]
    case EFF_BEAST:
      return [WEAPON_A_BE]
    case EFF_DRAGON:
    case EFF_DRAGONSTONE:
      return [WEAPON_A_BR]
  }

  return []
})
</script>
