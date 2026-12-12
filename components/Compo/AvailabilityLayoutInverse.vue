<template>
  <v-sheet
    :height="size"
    :width="size"
    class="availability"
    color="transparent"
  >
    <div class="availability__main">
      <slot name="kind" />
    </div>

    <!-- "d-flex" so that the icon position does not depend on the font -->
    <!-- (an inline image is put on the baseline of the line) -->
    <div class="availability__sub d-flex">
      <AppIconRarity
        v-if="rarityToDisplay"
        :rarity="rarityToDisplay"
        :size="numberToPx(subSize)"
        :class="{ 'filter-grayscale-1': disabled, 'opacity-50': disabled }"
      />
    </div>
  </v-sheet>
</template>

<script setup lang="ts">
import isNil from 'lodash-es/isNil'

import { numberToPx } from '~/utils/functions/numberToPx'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    rarity?: number
    size: number
  }>(),
  {
    disabled: false,
    rarity: undefined,
  },
)

const RARITY_WHEN_DISABLED_BUT_SHOWN = 5

const mainRatio = 1
// const mainSize = computed(() => props.size * mainRatio)
const mainPercent = computed(() => `${100 * mainRatio}%`)

const subRatio = 2 / 3
const subSize = computed(() => props.size * subRatio)
const subSizePercent = computed(() => `${100 * subRatio}%`)

const rarityToDisplay = computed(() =>
  isNil(props.rarity) ? RARITY_WHEN_DISABLED_BUT_SHOWN : props.rarity,
)
</script>

<style scoped lang="scss">
@use 'assets/styles/mixins';

.availability {
  position: relative;
}
.availability__main {
  @include mixins.pos-abso-center;

  width: v-bind('mainPercent');
  height: v-bind('mainPercent');

  display: flex;
  justify-content: center;
  align-items: center;
}
.availability__sub {
  z-index: 1;

  position: absolute;
  width: v-bind('subSizePercent');
  height: v-bind('subSizePercent');
  bottom: -5px;
  right: -5px;
}
</style>
