<template>
  <div v-if="groupKey === GROUP_BY_EMPTY_KEY">
    {{ t('units.groupBy.empty') }}
  </div>
  <AppIconMoveType
    v-else-if="field === COLUMN_MOVE_TYPE"
    v-tooltip="groupKey"
    :move-type="groupKey as MoveType"
    :size="iconSize"
  />
  <AppIconWeaponType
    v-else-if="isWeaponField"
    v-tooltip="groupKey"
    :weapon-type="groupKey as ExtendedWeaponType"
    :size="iconSize"
  />
  <AppIconElement
    v-else-if="field === COLUMN_ELEMENT"
    v-tooltip="groupKey"
    :element="groupKey as Element"
    :size="iconSize"
  />
  <div v-else-if="field === COLUMN_THEME">
    {{ t(`units.themes.${groupKey}`) }}
  </div>
  <div v-else>
    {{ groupKey }}
  </div>
</template>

<script setup lang="ts">
import {
  GROUP_BY_EMPTY_KEY,
  type UnitGroupByField,
} from '~/utils/types/units-group-by'
import {
  COLUMN_ELEMENT,
  COLUMN_MOVE_TYPE,
  COLUMN_THEME,
  COLUMN_WEAPON_TYPE,
  HYDRATED_WEAPON_COLOR,
  HYDRATED_WEAPON_FAMILY,
} from '~/utils/types/units-columns'
import type { MoveType } from '~/utils/types/moves'
import type { ExtendedWeaponType } from '~/utils/types/weapons'
import type { Element } from '~/utils/types/elements'

const props = defineProps<{
  field: UnitGroupByField
  groupKey: string
  iconSize: number
}>()

const { t } = useI18n()

const WEAPON_FIELDS = new Set<UnitGroupByField>([
  COLUMN_WEAPON_TYPE,
  HYDRATED_WEAPON_COLOR,
  HYDRATED_WEAPON_FAMILY,
])
const isWeaponField = computed(() => WEAPON_FIELDS.has(props.field))
</script>
