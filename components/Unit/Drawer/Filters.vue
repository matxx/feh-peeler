<!-- examples: -->
<!-- https://www.arcticsilverfox.com/unit_chart/ -->
<!-- https://kannadb.up.railway.app/feh/heroes/ -->
<!-- TODO: games / book / genders / blessings -->
<template>
  <div v-if="filters">
    <UnitDrawerNameField v-if="showName" />

    <div class="mt-1">
      <AppFiltersOnAvailability
        :size="SIZE"
        :availabilities="filters.availabilities"
        @toggle-availability="toggleAvailability"
      />
    </div>

    <!-- kind of hero -->
    <div class="mt-1">
      <div>
        <v-btn-group
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_ASCENDED)"
            @click="toggleTrait(UnitsFilters.TRAIT_ASCENDED)"
          >
            <img
              src="assets/icons/unit_types/ascended.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_REARMED)"
            @click="toggleTrait(UnitsFilters.TRAIT_REARMED)"
          >
            <img
              src="assets/icons/unit_types/rearmed.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_ATTUNED)"
            @click="toggleTrait(UnitsFilters.TRAIT_ATTUNED)"
          >
            <img
              src="assets/icons/unit_types/attuned.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_EMBLEM)"
            @click="toggleTrait(UnitsFilters.TRAIT_EMBLEM)"
          >
            <img
              src="assets/icons/unit_types/emblem.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_AIDED)"
            @click="toggleTrait(UnitsFilters.TRAIT_AIDED)"
          >
            <img
              src="assets/icons/unit_types/aided.png"
              :width="size"
              :height="size"
            />
          </v-btn>
        </v-btn-group>
      </div>

      <div>
        <v-btn-group
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_ENTWINED)"
            @click="toggleTrait(UnitsFilters.TRAIT_ENTWINED)"
          >
            <img
              src="assets/icons/unit_types/entwined.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_VISTA)"
            @click="toggleTrait(UnitsFilters.TRAIT_VISTA)"
          >
            <img
              src="assets/icons/unit_types/vista.png"
              :width="size"
              :height="size"
            />
          </v-btn>
        </v-btn-group>

        <v-btn-group
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_DUO)"
            @click="toggleTrait(UnitsFilters.TRAIT_DUO)"
          >
            <img
              src="assets/icons/unit_types/duo.png"
              :width="size"
              :height="size"
            />
          </v-btn>
          <v-btn
            size="small"
            class="text-primary"
            :active="filters.traits.has(UnitsFilters.TRAIT_HARMONIZED)"
            @click="toggleTrait(UnitsFilters.TRAIT_HARMONIZED)"
          >
            <img
              src="assets/icons/unit_types/harmonized.png"
              :width="size"
              :height="size"
            />
          </v-btn>
        </v-btn-group>
      </div>
    </div>

    <div class="mt-1">
      <v-btn-group
        divided
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.traits.has(UnitsFilters.TRAIT_LEGENDARY)"
          @click="toggleTrait(UnitsFilters.TRAIT_LEGENDARY)"
        >
          <img
            src="assets/icons/unit_types/legendary.png"
            :width="size"
            :height="size"
          />
        </v-btn>
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.traits.has(UnitsFilters.TRAIT_MYTHIC)"
          @click="toggleTrait(UnitsFilters.TRAIT_MYTHIC)"
        >
          <img
            src="assets/icons/unit_types/mythic.png"
            :width="size"
            :height="size"
          />
        </v-btn>
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.traits.has(UnitsFilters.TRAIT_CHOSEN)"
          @click="toggleTrait(UnitsFilters.TRAIT_CHOSEN)"
        >
          <img
            src="assets/icons/unit_types/chosen.png"
            :width="size"
            :height="size"
          />
        </v-btn>
      </v-btn-group>
    </div>

    <!-- legendary/mythic/chosen element -->
    <div class="mt-1">
      <div>
        <v-btn-group
          v-for="(list, index) in ELEMENTS_FOR_FILTERS"
          :key="index"
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            v-for="element in list"
            :key="element"
            size="small"
            class="text-primary"
            :active="filters.elements.has(element)"
            @click="toggleElement(element)"
          >
            <AppIconElement
              :element="element"
              :size="size"
            />
          </v-btn>
        </v-btn-group>
      </div>
    </div>

    <div class="mt-1">
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.isRefresher !== null"
          @click="cycleFilter('isRefresher')"
        >
          <v-icon start>
            {{ iconForBool(filters.isRefresher) }}
          </v-icon>
          <img
            src="assets/icons/unit_types/dancer.png"
            :width="size"
            :height="size"
          />
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.hasResplendent !== null"
          @click="cycleFilter('hasResplendent')"
        >
          <v-icon start>
            {{ iconForBool(filters.hasResplendent) }}
          </v-icon>
          <img
            src="assets/icons/resplendent.png"
            :width="size"
            :height="size"
          />
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          v-tooltip:bottom="t('units.filters.tooltips.isOwned')"
          size="small"
          class="text-primary"
          :active="filters.isOwned !== null"
          @click="cycleFilter('isOwned')"
        >
          <v-icon start>
            {{ iconForBool(filters.isOwned) }}
          </v-icon>
          {{ t('units.filters.buttons.isOwned') }}
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          v-tooltip:bottom="t('units.filters.tooltips.isTT')"
          size="small"
          class="text-primary"
          :active="filters.isTT !== null"
          @click="cycleFilter('isTT')"
        >
          <v-icon start>
            {{ iconForBool(filters.isTT) }}
          </v-icon>
          {{ t('units.filters.buttons.isTT') }}
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          v-tooltip:bottom="t('units.filters.tooltips.isGHB')"
          size="small"
          class="text-primary"
          :active="filters.isGHB !== null"
          @click="cycleFilter('isGHB')"
        >
          <v-icon start>
            {{ iconForBool(filters.isGHB) }}
          </v-icon>
          {{ t('units.filters.buttons.isGHB') }}
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          v-tooltip:bottom="t('units.filters.tooltips.isBrave')"
          size="small"
          class="text-primary"
          :active="filters.isBrave !== null"
          @click="cycleFilter('isBrave')"
        >
          <v-icon start>
            {{ iconForBool(filters.isBrave) }}
          </v-icon>
          {{ t('units.filters.buttons.isBrave') }}
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.isFallen !== null"
          @click="cycleFilter('isFallen')"
        >
          <v-icon start>
            {{ iconForBool(filters.isFallen) }}
          </v-icon>
          Fallen
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.isStory !== null"
          @click="cycleFilter('isStory')"
        >
          <v-icon start>
            {{ iconForBool(filters.isStory) }}
          </v-icon>
          Askr Trio
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <v-btn-group
        v-for="cat in SKILL_CATEGORIES_FOR_PRF"
        :key="cat"
        color="primary"
        density="compact"
        variant="outlined"
        class="mr-1"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.hasPrf[cat] !== null"
          @click="cyclePrf(cat)"
        >
          <v-icon start>
            {{ iconForBool(filters.hasPrf[cat]) }}
          </v-icon>
          PRF
          <SkillImgCategory
            :category="cat"
            :size="size"
            class="ml-2"
          />
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.hasRefine !== null"
          @click="cycleFilter('hasRefine')"
        >
          <v-icon start>
            {{ iconForBool(filters.hasRefine) }}
          </v-icon>
          {{ t('units.filters.buttons.hasRefine') }}
        </v-btn>
      </v-btn-group>

      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
        class="ml-1"
      >
        <v-btn
          size="small"
          class="text-primary"
          :active="filters.hasRemix !== null"
          @click="cycleFilter('hasRemix')"
        >
          <v-icon start>
            {{ iconForBool(filters.hasRemix) }}
          </v-icon>
          {{ t('units.filters.buttons.hasRemix') }}
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <v-btn-group
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          v-for="moveType in SORTED_MOVE_TYPES"
          :key="moveType"
          size="small"
          class="text-primary"
          :active="filters.moves.has(moveType)"
          @click="toggleMove(moveType)"
        >
          <AppIconMoveType
            :move-type="moveType"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <AppFiltersWeaponTypes
        v-model:weapons="filters.weapons"
        :size="size"
      />
    </div>

    <div class="mt-1">
      <v-select
        v-model="filters.books"
        :items="itemsForBooks"
        multiple
        clearable
        density="compact"
        hide-details
        :label="t('units.filters.selects.books')"
      />
    </div>

    <div class="mt-1">
      <v-select
        v-model="filters.themes"
        :items="itemsForThemes"
        multiple
        clearable
        density="compact"
        hide-details
        :label="t('units.filters.selects.themes')"
      />
    </div>

    <template v-if="storeDataConstants.constants">
      <div class="mt-1">
        <v-select
          v-model="filters.genders"
          :items="storeDataConstants.constants.units_genders"
          multiple
          clearable
          density="compact"
          hide-details
          :label="t('units.filters.selects.genders')"
        />
      </div>
    </template>

    <div class="mt-3">
      <h4>
        {{ t('units.filters.headers.game') }}
      </h4>
      <div
        v-for="(row, index) in GAME_ICON_INDEXES_FOR_FILTERS"
        :key="index"
      >
        <v-btn-group
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            v-for="gameIconIndex in row"
            :key="gameIconIndex"
            size="small"
            class="text-primary"
            :active="filters.games.has(gameIconIndex)"
            @click="toggleGame(gameIconIndex)"
          >
            <AppIconGame
              :index="gameIconIndex"
              :size="size"
            />
          </v-btn>
        </v-btn-group>
      </div>
    </div>

    <div class="mt-3">
      <h4>
        {{ t('units.filters.headers.stats') }}
      </h4>
      <div
        v-for="stat in STATS_AND_BST"
        :key="stat"
        class="d-flex align-center"
      >
        <div class="width-stat-headers">
          {{ t(`global.stats.${stat}`) }}
        </div>
        <v-range-slider
          v-model="filters.stats[stat]"
          :max="
            storeDataConstants.constants &&
            storeDataConstants.constants[`units_max_${stat}`]
          "
          :min="0"
          :step="1"
          class="align-center mx-5"
          hide-details
          thumb-label
        />
      </div>
    </div>

    <div class="mt-3">
      <h4>
        {{ t('units.filters.headers.version') }}
      </h4>
      <AppFiltersVersionRange
        v-model:min="filters.versionRange[0]"
        v-model:max="filters.versionRange[1]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import sortBy from 'lodash-es/sortBy'

import * as UnitsFilters from '~/utils/types/units-filters'
import type { IFilters, Trait } from '~/utils/types/units-filters'
import { ELEMENTS_FOR_FILTERS, type Element } from '~/utils/types/elements'
import { SORTED_MOVE_TYPES, type MoveType } from '~/utils/types/moves'
import { GAME_ICON_INDEXES_FOR_FILTERS } from '~/utils/types/games'
import { STATS_AND_BST } from '~/utils/types/units-stats'
import { cycleState } from '~/utils/functions/cycleState'
import { iconForBool } from '~/utils/functions/iconFor'
import type { Availability } from '~/utils/types/units-availabilities'
import { ALL_THEMES } from '~/utils/types/units-themes'
import { BOOKS_COUNT } from '~/utils/types/constants'
import {
  SKILL_CATEGORIES_FOR_PRF,
  type SkillCategory,
} from '~/utils/types/skills'

const SIZE = 24

const filters = defineModel<IFilters>('filters')
withDefaults(
  defineProps<{
    size: number
    showName?: boolean
  }>(),
  {
    showName: true,
  },
)
const { t } = useI18n()
const storeDataConstants = useStoreDataConstants()

function toggleAvailability(availability: Availability) {
  if (!filters.value) return

  if (filters.value.availabilities.has(availability)) {
    filters.value.availabilities.delete(availability)
  } else {
    filters.value.availabilities.add(availability)
  }
}
function toggleTrait(trait: Trait) {
  if (!filters.value) return

  if (filters.value.traits.has(trait)) {
    filters.value.traits.delete(trait)
  } else {
    filters.value.traits.add(trait)
  }
}
function toggleMove(moveType: MoveType) {
  if (!filters.value) return

  if (filters.value.moves.has(moveType)) {
    filters.value.moves.delete(moveType)
  } else {
    filters.value.moves.add(moveType)
  }
}
function toggleGame(gameIconIndex: number) {
  if (!filters.value) return

  if (filters.value.games.has(gameIconIndex)) {
    filters.value.games.delete(gameIconIndex)
  } else {
    filters.value.games.add(gameIconIndex)
  }
}
function toggleElement(element: Element) {
  if (!filters.value) return

  if (filters.value.elements.has(element)) {
    filters.value.elements.delete(element)
  } else {
    filters.value.elements.add(element)
  }
}

function cycleFilter(
  key:
    | 'isRefresher'
    | 'hasResplendent'
    | 'isOwned'
    | 'isBrave'
    | 'isFallen'
    | 'isStory'
    | 'isTT'
    | 'isGHB'
    | 'hasRefine'
    | 'hasRemix',
) {
  if (!filters.value) return

  filters.value[key] = cycleState(filters.value[key])
}

function cyclePrf(key: SkillCategory) {
  if (!filters.value) return

  filters.value.hasPrf[key] = cycleState(filters.value.hasPrf[key])
}

const itemsForThemes = sortBy(
  ALL_THEMES.map((theme) => ({
    value: theme,
    title: t(`units.themes.${theme}`),
  })),
  'title',
)

const itemsForBooks = Array.from({ length: BOOKS_COUNT }).map(
  (_, index) => index + 1,
)
</script>

<style lang="scss" scoped>
.width-stat-headers {
  flex: 0 0 40px;
}
</style>
