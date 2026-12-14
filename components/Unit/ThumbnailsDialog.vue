<template>
  <v-dialog
    v-model="isOpen"
    width="auto"
  >
    <v-card>
      <v-card-text class="ma-3 pa-0">
        <!-- a scoped class would not have any effect here -->
        <!-- because "v-dialog" gets teleported in body -->
        <RecycleScroller
          v-slot="{ item }"
          ref="scroller"
          :items="unitsLines"
          :item-size="frameSize"
          :style="{
            width: widthPx,
            height: heightPx,
          }"
        >
          <div class="d-flex">
            <!-- prettier-ignore -->
            <CompoUnitThumbnailCatalog
              v-for="unit in (item.units as IUnit[])"
              :key="unit.id"
              :unit="unit"
              :rarity="
                storeDataUnitsAvailabilities.getUnitMinimumObtainableIntegerRarity(
                  unit.id,
                )
              "
              :frame-size="frameSize"
              :thumbnail-size="thumbnailSize"
              :checked="checkedIds.has(unit.id)"
              :crossed="!checkedIds.has(unit.id)"
              show-weapon
              class="cursor-pointer"
              @click="storeGlobals.showUnit(unit.id)"
            />
          </div>
        </RecycleScroller>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import sortBy from 'lodash-es/sortBy'

import type { IUnit, UnitId } from '~/utils/types/units'
import { chunkMaxLength } from '~/utils/functions/typeSafe'
import { numberToPx } from '~/utils/functions/numberToPx'

const isOpen = defineModel<boolean>({ default: false })
const props = withDefaults(
  defineProps<{
    units: IUnit[]
    checkedIds: Set<UnitId>
    frameSize: number
    thumbnailSize: number
    columnsCount?: number
  }>(),
  {
    columnsCount: 5,
  },
)

const storeGlobals = useStoreGlobals()
const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()

const scroller = useTemplateRef('scroller')
const container = computed<HTMLElement | undefined>(() => scroller.value?.$el)
const { scrollbarWidth } = useScroll(container)

const unitsLines = computed(() =>
  chunkMaxLength(
    sortBy(props.units, ['origin', 'id_int']),
    props.columnsCount,
  ).map((line, index) => ({
    id: index,
    units: line,
  })),
)

const columnsShown = computed(() =>
  Math.min(props.columnsCount, props.units.length),
)
const widthPx = computed(() =>
  numberToPx(props.frameSize * columnsShown.value + scrollbarWidth.value),
)
const linesShown = computed(() =>
  Math.min(unitsLines.value.length, props.columnsCount),
)
const heightPx = computed(() => numberToPx(props.frameSize * linesShown.value))
</script>
