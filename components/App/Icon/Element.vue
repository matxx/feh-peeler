<template>
  <AppSpriteSheet
    sheet="Blessing"
    frame="Icon_Blessing.png"
    :grid="BLESSING_ICONS_GRID"
    :cell="getBlessingCell(element)"
    :size="size"
    class="d-inline-block"
    role="img"
    :aria-label="t(`global.assets.icons.alt.elements.${element}`)"
  />
</template>

<script setup lang="ts">
import {
  BLESSING_ICONS_GRID,
  getBlessingCell,
} from '~/utils/functions/blessingIcon'
import type { Element } from '~/utils/types/elements'

/**
 * Icon of the blessing of an element.
 */
defineProps<{
  element: Element
  size: number
}>()

const { t } = useI18n()
</script>
