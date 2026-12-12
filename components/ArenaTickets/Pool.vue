<template>
  <div>
    <div class="d-flex align-center ga-3">
      <h4 class="text-subtitle-2 text-no-wrap flex-shrink-0">
        {{ t('arenaTickets.wishlist') }} :
      </h4>

      <!-- one scrollable line when pools are side by side -->
      <div class="d-flex flex-wrap flex-md-nowrap overflow-x-auto">
        <CompoUnitThumbnailCatalog
          v-for="unit in sortedUnits"
          :key="unit.id"
          :unit="unit"
          :rarity="5"
          :frame-size="listFrameSize"
          :thumbnail-size="listThumbnailSize"
          show-weapon
          class="cursor-pointer"
          @click="storeGlobals.showUnit(unit.id)"
        />
        <CompoUnitThumbnailCatalogEmpty
          v-if="!sortedUnits.length"
          :frame-size="listFrameSize"
        />
      </div>
    </div>

    <v-table class="text-no-wrap mt-3">
      <thead>
        <tr>
          <th />
          <th
            v-for="color in SORTED_WEAPON_COLORS"
            :key="color"
            class="text-end"
          >
            <AppIconOrb
              :weapon-type="color"
              :size="tileSize"
            />
          </th>
          <th class="text-end">
            {{ t('global.total') }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <th>
            <UnitSource
              :availability="availability"
              :tile-size="tileSize"
            />
          </th>
          <td
            v-for="color in SORTED_WEAPON_COLORS"
            :key="color"
            class="text-end"
          >
            <AppLink
              :disabled="isLoading || !poolCountByColor[color]"
              href="#"
              @click.prevent="show(color)"
            >
              {{ isLoading ? t('global.NA') : wantedCountByColor[color] }}
              /
              {{ isLoading ? t('global.NA') : poolCountByColor[color] }}
            </AppLink>
          </td>
          <th class="text-end">
            <AppLink
              :disabled="isLoading || !poolCount"
              href="#"
              @click.prevent="show(undefined)"
            >
              {{ isLoading ? t('global.NA') : wantedCount }}
              /
              {{ isLoading ? t('global.NA') : poolCount }}
            </AppLink>
          </th>
        </tr>
        <tr>
          <th>
            {{ t('arenaTickets.chance') }}
          </th>
          <td
            v-for="color in SORTED_WEAPON_COLORS"
            :key="color"
            class="text-end"
          >
            {{
              isLoading
                ? t('global.NA')
                : percent(wantedCountByColor[color], poolCountByColor[color])
            }}
          </td>
          <th class="text-end">
            {{ isLoading ? t('global.NA') : percent(wantedCount, poolCount) }}
          </th>
        </tr>
      </tbody>
    </v-table>

    <UnitThumbnailsDialog
      v-model="isDialogOpen"
      :units="dialogUnits"
      :checked-ids="wantedUnitIds"
      :frame-size="frameSize"
      :thumbnail-size="thumbnailSize"
      :columns-count="columnsCount"
    />
  </div>
</template>

<script setup lang="ts">
import sortBy from 'lodash-es/sortBy'

import {
  type IUnit,
  getEmptyUnitsCountByWeaponColor,
} from '~/utils/types/units'
import type { Availability } from '~/utils/types/units-availabilities'
import { SORTED_WEAPON_COLORS, type WeaponColor } from '~/utils/types/weapons'

const props = withDefaults(
  defineProps<{
    availability: Availability
    // units of this pool that are wanted
    units: IUnit[]
    isLoading?: boolean
  }>(),
  {
    isLoading: false,
  },
)

const { t } = useI18n()
const { mobile } = useDisplay()
const storeGlobals = useStoreGlobals()
const storeDataUnits = useStoreDataUnits()

const frameSize = computed(() => (mobile.value ? 60 : 90))
const thumbnailSize = computed(() => (mobile.value ? 50 : 80))
const tileSize = 30
const columnsCount = 5

// list of wanted units
const listFrameSize = 60
const listThumbnailSize = 50
const sortedUnits = computed(() =>
  sortBy(props.units, ['sortableWeaponColor', 'nameForSorting']),
)

function countByColor(units: IUnit[]) {
  const res = getEmptyUnitsCountByWeaponColor()
  units.forEach((unit) => {
    res[unit.weaponColor] += 1
  })
  return res
}

const poolUnits = computed(
  () => storeDataUnits.unitsByAvailability[props.availability] || [],
)
const poolCountByColor = computed(() => countByColor(poolUnits.value))
const poolCount = computed(() => poolUnits.value.length)

const wantedCountByColor = computed(() => countByColor(props.units))
const wantedCount = computed(() => props.units.length)
const wantedUnitIds = computed(
  () => new Set(props.units.map((unit) => unit.id)),
)

// dialog with all units of the pool (for a color)

const isDialogOpen = ref(false)
const shownWeaponColor = ref<WeaponColor>()
function show(color?: WeaponColor) {
  shownWeaponColor.value = color
  isDialogOpen.value = true
}
const dialogUnits = computed(() =>
  shownWeaponColor.value
    ? poolUnits.value.filter(
        (unit) => unit.weaponColor === shownWeaponColor.value,
      )
    : poolUnits.value,
)

function percent(count: number, total: number) {
  if (!total) return t('global.NA')

  return `${((100 * count) / total).toFixed(1)} %`
}
</script>
