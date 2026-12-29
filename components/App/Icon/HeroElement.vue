<template>
  <AppSpriteSheet
    v-if="cell"
    sheet="Blessing"
    frame="Icon_Blessing.png"
    :grid="BLESSING_ICONS_GRID"
    :cell="cell"
    :size="size"
    role="img"
    :aria-label="t(`global.assets.icons.alt.elements.${unit.element}`)"
  />
</template>

<script setup lang="ts">
import {
  BLESSING_ICONS_GRID,
  getHeroBlessingCell,
} from '~/utils/functions/blessingIcon'
import type { IUnitThumbnail } from '~/utils/types/units'

/**
 * Icon of a legendary, chosen or mythic hero.
 */
const props = defineProps<{
  unit: IUnitThumbnail
  size: number
}>()

const { t } = useI18n()

const cell = computed(() => getHeroBlessingCell(props.unit))
</script>
