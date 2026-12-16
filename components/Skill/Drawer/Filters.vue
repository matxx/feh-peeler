<!-- examples: -->
<!-- https://kannadb.up.railway.app/feh/skills/all/ -->
<template>
  <div v-if="filters">
    <div v-show="!mobile">
      <v-text-field
        v-model="filters.name"
        :loading="storeSkillsFilters.isUpdating"
        :color="storeSkillsFilters.searchNameIsActive ? 'success' : 'primary'"
        :counter="storeSkillsFilters.searchNameCounter"
        density="compact"
        clearable
        :label="t('skills.filters.skillName')"
        :error-messages="storeSkillsFilters.searchNameErrorMessages"
      />
    </div>

    <div class="mt-1">
      <v-text-field
        v-model="filters.description"
        :loading="storeSkillsFilters.isUpdating"
        :color="
          storeSkillsFilters.searchDescriptionIsActive ? 'success' : 'primary'
        "
        :counter="storeSkillsFilters.searchDescriptionCounter"
        density="compact"
        clearable
        :label="t('skills.filters.skillDescription')"
        :error-messages="storeSkillsFilters.searchDescriptionErrorMessages"
      />
    </div>

    <div class="mt-1">
      <h4>
        {{ t('skills.filters.headers.availability') }}
      </h4>
    </div>

    <div class="mt-1">
      <AppFiltersOnAvailability
        :size="SIZE"
        :availabilities="filters.availabilities"
        @toggle-availability="toggleAvailability"
      />
    </div>

    <div class="mt-1">
      <v-checkbox
        v-model="isHofSelected"
        hide-details
      >
        <template #label>
          <span v-tooltip:bottom="t('skills.filters.hof.name')">
            {{ t('skills.filters.hof.abbr') }}
          </span>

          <v-icon
            v-tooltip:bottom="t('skills.filters.hof.tooltip')"
            color="info"
            size="x-small"
            class="ml-3"
            @click.prevent
          >
            mdi-information-outline
          </v-icon>

          <v-menu location="bottom">
            <template #activator="{ props }">
              <v-btn-group
                v-show="filters.hof !== HOF_DISABLED"
                color="primary"
                density="compact"
                variant="outlined"
                class="ml-3"
              >
                <v-btn
                  size="small"
                  class="text-primary"
                  v-bind="props"
                >
                  {{ t(`skills.filters.hof.prepend.${filters.hof}`) }}
                </v-btn>
              </v-btn-group>
            </template>

            <v-list color="primary">
              <v-list-item
                v-for="item in HOF_FILTER_LIST"
                :key="item"
                :value="item"
                @click="filters.hof = item"
              >
                <v-list-item-title>
                  {{ t(`skills.filters.hof.title.${item}`) }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>

          <v-menu location="bottom">
            <template #activator="{ props }">
              <v-btn-group
                v-show="filters.hof !== HOF_DISABLED"
                v-tooltip:bottom="
                  t('skills.filters.hof.tooltipVersion', {
                    version: storeSkillsFilters.versionThreshold,
                  })
                "
                color="primary"
                density="compact"
                variant="outlined"
                class="ml-3"
              >
                <v-btn
                  size="small"
                  class="text-primary"
                  v-bind="props"
                >
                  v{{ filters.hofVersion }}
                </v-btn>
              </v-btn-group>
            </template>

            <v-list color="primary">
              <v-list-item
                v-for="version in storeDataSkills.currentVersions"
                :key="version"
                :value="version"
                @click="filters.hofVersion = version"
              >
                <v-list-item-title> v{{ version }} </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </template>
      </v-checkbox>
    </div>

    <div class="mt-1">
      <h4>
        {{ t('skills.filters.headers.type') }}
      </h4>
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
          :active="filters.isMax !== null"
          @click="cycleFilter('isMax')"
        >
          <v-icon start>
            {{ iconForBool(filters.isMax) }}
          </v-icon>
          {{ t('skills.filters.isMax') }}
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
          :active="filters.isPrf !== null"
          @click="cycleFilter('isPrf')"
        >
          <v-icon start>
            {{ iconForBool(filters.isPrf) }}
          </v-icon>
          {{ t('skills.filters.isPrf') }}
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
          :active="filters.isArcane !== null"
          @click="cycleFilter('isArcane')"
        >
          <v-icon start>
            {{ iconForBool(filters.isArcane) }}
          </v-icon>
          <img
            src="assets/icons/unit_types/rearmed.png"
            :width="SIZE"
            :height="SIZE"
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
          :active="filters.hasRefine !== null"
          @click="cycleFilter('hasRefine')"
        >
          <v-icon start>
            {{ iconForBool(filters.hasRefine) }}
          </v-icon>
          {{ t('skills.filters.hasRefine') }}
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-1">
      <div>
        <v-btn-group
          v-for="(line, index) in WEAPONS_FOR_SKILLS_FILTERS"
          :key="index"
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            v-for="weapon in line"
            :key="weapon"
            size="small"
            class="text-primary"
            :active="filters.weaponTypes.has(weapon)"
            @click="toggleWeapon(weapon)"
          >
            <AppIconWeaponType
              :weapon-type="weapon"
              :size="SIZE"
            />
          </v-btn>
        </v-btn-group>
      </div>
    </div>
    <div class="mt-1">
      <div>
        <v-btn-group
          v-for="(line, index) in CATEGORIES_FOR_SKILLS_FILTERS"
          :key="index"
          divided
          color="primary"
          density="compact"
          variant="outlined"
        >
          <v-btn
            v-for="category in line"
            :key="category"
            size="small"
            class="text-primary"
            :active="filters.categories.has(category)"
            @click="toggleCategory(category)"
          >
            <SkillImgCategory
              :category="category"
              :size="SIZE"
            />
          </v-btn>
        </v-btn-group>
      </div>
    </div>

    <div class="mt-3 d-flex align-center">
      <h4>
        {{ t('skills.filters.headers.whoCanInheritOrEquip') }}
      </h4>
      <v-btn
        icon
        size="x-small"
        variant="text"
        class="ml-1"
        @click="canUseModeDialog = true"
      >
        <v-icon size="small">mdi-cog</v-icon>
      </v-btn>
    </div>

    <v-dialog
      v-model="canUseModeDialog"
      max-width="450"
    >
      <v-card>
        <v-card-title>
          {{ t('skills.filters.canUseMode.title') }}
          <v-btn
            icon
            size="small"
            variant="text"
            class="float-right"
            @click="canUseModeDialog = false"
          >
            <v-icon> mdi-close </v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <div class="mb-3">
            <div class="d-flex align-center">
              <span
                class="text-body-2"
                style="width: 110px"
              >
                {{ t('skills.filters.canUseMode.moveTypes') }}:
              </span>
              <v-switch
                v-if="filters"
                v-model="filters.canUseMode.moves"
                :true-value="CAN_USE_INTERSECTION"
                :false-value="CAN_USE_UNION"
                :label="
                  filters.canUseMode.moves === CAN_USE_INTERSECTION
                    ? t('skills.filters.canUseMode.intersection')
                    : t('skills.filters.canUseMode.union')
                "
                color="primary"
                density="compact"
                hide-details
                class="ml-2 flex-grow-0"
              />
            </div>
            <div
              v-if="filters"
              class="d-flex align-center ga-1 mt-2 text-caption text-medium-emphasis"
            >
              <v-btn-group
                density="compact"
                color="primary"
                variant="outlined"
                class="pointer-events-none mr-2"
              >
                <v-btn
                  size="x-small"
                  :active="false"
                >
                  <AppIconMoveType
                    :move-type="MOVE_I"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="false"
                >
                  <AppIconMoveType
                    :move-type="MOVE_A"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="true"
                >
                  <AppIconMoveType
                    :move-type="MOVE_C"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="true"
                >
                  <AppIconMoveType
                    :move-type="MOVE_F"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
              </v-btn-group>

              {{ t('skills.filters.canUseMode.examplePrefix') }}
              <AppIconMoveType
                :move-type="MOVE_C"
                :size="EXAMPLE_ICON_SIZE"
              />
              {{
                filters.canUseMode.moves === CAN_USE_INTERSECTION
                  ? t('skills.filters.canUseMode.and')
                  : t('skills.filters.canUseMode.or')
              }}
              <AppIconMoveType
                :move-type="MOVE_F"
                :size="EXAMPLE_ICON_SIZE"
              />
            </div>
          </div>
          <div>
            <div class="d-flex align-center">
              <span
                class="text-body-2"
                style="width: 110px"
              >
                {{ t('skills.filters.canUseMode.weaponTypes') }}:
              </span>
              <v-switch
                v-if="filters"
                v-model="filters.canUseMode.weapons"
                :true-value="CAN_USE_INTERSECTION"
                :false-value="CAN_USE_UNION"
                :label="
                  filters.canUseMode.weapons === CAN_USE_INTERSECTION
                    ? t('skills.filters.canUseMode.intersection')
                    : t('skills.filters.canUseMode.union')
                "
                color="primary"
                density="compact"
                hide-details
                class="ml-2 flex-grow-0"
              />
            </div>
            <div
              v-if="filters"
              class="d-flex align-center ga-1 mt-2 text-caption text-medium-emphasis"
            >
              <v-btn-group
                density="compact"
                color="primary"
                variant="outlined"
                class="pointer-events-none mr-2"
              >
                <v-btn
                  size="x-small"
                  :active="true"
                >
                  <AppIconWeaponType
                    :weapon-type="WEAPON_R_SW"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="true"
                >
                  <AppIconWeaponType
                    :weapon-type="WEAPON_B_LA"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="false"
                >
                  <AppIconWeaponType
                    :weapon-type="WEAPON_G_AX"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
                <v-btn
                  size="x-small"
                  :active="false"
                >
                  <AppIconWeaponType
                    :weapon-type="WEAPON_C_ST"
                    :size="EXAMPLE_ICON_SIZE"
                  />
                </v-btn>
              </v-btn-group>
              {{ t('skills.filters.canUseMode.examplePrefix') }}
              <AppIconWeaponType
                :weapon-type="WEAPON_R_SW"
                :size="EXAMPLE_ICON_SIZE"
              />
              {{
                filters.canUseMode.weapons === CAN_USE_INTERSECTION
                  ? t('skills.filters.canUseMode.and')
                  : t('skills.filters.canUseMode.or')
              }}
              <AppIconWeaponType
                :weapon-type="WEAPON_B_LA"
                :size="EXAMPLE_ICON_SIZE"
              />
            </div>
          </div>
          <div class="mt-3">
            <div class="d-flex align-center">
              <span
                class="text-body-2"
                style="width: 110px"
              >
                {{ t('skills.filters.canUseMode.weaponsTable') }}:
              </span>
              <v-switch
                v-if="filters"
                v-model="filters.canUseMode.weaponsTable"
                :true-value="CAN_USE_WEAPONS_TABLE_COMPLETE"
                :false-value="CAN_USE_WEAPONS_TABLE_SIMPLIFIED"
                :label="
                  filters.canUseMode.weaponsTable ===
                  CAN_USE_WEAPONS_TABLE_COMPLETE
                    ? t('skills.filters.canUseMode.complete')
                    : t('skills.filters.canUseMode.simplified')
                "
                color="primary"
                density="compact"
                hide-details
                class="ml-2 flex-grow-0"
              />
            </div>
            <div class="mt-2 text-caption text-medium-emphasis">
              {{ t('skills.filters.canUseMode.weaponsTableHint') }}
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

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
          :active="filters.canUse.moves.has(moveType)"
          @click="toggleMove(moveType)"
        >
          <AppIconMoveType
            :move-type="moveType"
            :size="size"
          />
        </v-btn>
      </v-btn-group>
    </div>

    <div
      v-if="filters.canUseMode.weaponsTable === CAN_USE_WEAPONS_TABLE_COMPLETE"
      class="mt-1"
    >
      <AppFiltersWeaponTypes
        v-model:weapons="filters.canUse.weapons"
        :size="SIZE"
      />
    </div>
    <div
      v-else
      class="mt-1"
    >
      <v-btn-group
        v-for="(line, index) in WEAPONS_FOR_SKILLS_FILTERS"
        :key="index"
        divided
        color="primary"
        density="compact"
        variant="outlined"
      >
        <v-btn
          v-for="weapon in line"
          :key="weapon"
          size="small"
          class="text-primary"
          :active="filters.canUse.weapons.has(weapon)"
          @click="toggleCanUseWeapon(weapon)"
        >
          <AppIconWeaponType
            :weapon-type="weapon"
            :size="SIZE"
          />
        </v-btn>
      </v-btn-group>
    </div>

    <div class="mt-3">
      <h4>
        {{ t('skills.filters.headers.stats') }}
      </h4>
      <div
        v-for="stat in STATS"
        :key="stat"
        class="d-flex align-center"
      >
        <div class="width-stat-headers">
          {{ t(`skills.filters.stats.${stat}`) }}
        </div>
        <v-range-slider
          v-model="filters.stats[stat]"
          :max="
            storeDataConstants.constants &&
            storeDataConstants.constants[`skills_max_${stat}`]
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
        {{ t('skills.filters.headers.preInheritance') }}
      </h4>
    </div>

    <div class="mt-1">
      <AppFiltersOnAvailability
        :size="SIZE"
        :availabilities="filters.preInheritance"
        @toggle-availability="togglePreInheritance"
      />
    </div>

    <div class="mt-3">
      <h4>
        {{ t('skills.filters.headers.version') }}
      </h4>
      <AppFiltersVersionRange
        v-model:min="filters.versionRange[0]"
        v-model:max="filters.versionRange[1]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  STATS,
  HOF_FILTER_LIST,
  HOF_DISABLED,
  HOF_25,
  CAN_USE_UNION,
  CAN_USE_INTERSECTION,
  CAN_USE_WEAPONS_TABLE_SIMPLIFIED,
  CAN_USE_WEAPONS_TABLE_COMPLETE,
  type IFilters,
} from '~/utils/types/skills-filters'
import {
  SORTED_MOVE_TYPES,
  MOVE_I,
  MOVE_A,
  MOVE_C,
  MOVE_F,
  type MoveType,
} from '~/utils/types/moves'
import {
  WEAPONS_FOR_SKILLS_FILTERS,
  WEAPON_R_SW,
  WEAPON_B_LA,
  WEAPON_G_AX,
  WEAPON_C_ST,
  type ExtendedWeaponType,
} from '@/utils/types/weapons'
import type { Availability } from '~/utils/types/units-availabilities'
import {
  CATEGORIES_FOR_SKILLS_FILTERS,
  type SkillCategory,
} from '~/utils/types/skills'
import { cycleState } from '~/utils/functions/cycleState'
import { iconForBool } from '~/utils/functions/iconFor'

const SIZE = 24
const EXAMPLE_ICON_SIZE = 18

const filters = defineModel<IFilters>('filters')
defineProps<{
  size: number
}>()
const { t } = useI18n()
const { mobile } = useDisplay()
const storeDataConstants = useStoreDataConstants()
const storeSkillsFilters = useStoreSkillsFilters()
const storeDataSkills = useStoreDataSkills()

const canUseModeDialog = ref(false)

const isHofSelected = ref(false)
watch(
  filters,
  () => {
    isHofSelected.value = !!filters.value && filters.value.hof !== HOF_DISABLED
  },
  { immediate: true },
)
watch(isHofSelected, () => {
  if (!filters.value) return

  filters.value.hof = isHofSelected.value ? HOF_25 : HOF_DISABLED
})

// the two tables don't offer the same weapon types:
// a selection made in one would be meaningless in the other
watch(
  () => filters.value?.canUseMode.weaponsTable,
  (table, oldTable) => {
    if (!filters.value || !oldTable || table === oldTable) return

    filters.value.canUse.weapons.clear()
  },
)

function toggleAvailability(availability: Availability) {
  const val = filters.value
  if (!val) return

  if (val.availabilities.has(availability)) {
    val.availabilities.delete(availability)
  } else {
    val.availabilities.add(availability)
  }
}
function togglePreInheritance(availability: Availability) {
  const val = filters.value
  if (!val) return

  if (val.preInheritance.has(availability)) {
    val.preInheritance.delete(availability)
  } else {
    val.preInheritance.add(availability)
  }
}
function toggleWeapon(weaponType: ExtendedWeaponType) {
  const val = filters.value
  if (!val) return

  if (val.weaponTypes.has(weaponType)) {
    val.weaponTypes.delete(weaponType)
  } else {
    val.weaponTypes.add(weaponType)
  }
}
function toggleCategory(category: SkillCategory) {
  const val = filters.value
  if (!val) return

  if (val.categories.has(category)) {
    val.categories.delete(category)
  } else {
    val.categories.add(category)
  }
}

function toggleMove(moveType: MoveType) {
  const val = filters.value
  if (!val) return

  if (val.canUse.moves.has(moveType)) {
    val.canUse.moves.delete(moveType)
  } else {
    val.canUse.moves.add(moveType)
  }
}
function toggleCanUseWeapon(weaponType: ExtendedWeaponType) {
  const val = filters.value
  if (!val) return

  if (val.canUse.weapons.has(weaponType)) {
    val.canUse.weapons.delete(weaponType)
  } else {
    val.canUse.weapons.add(weaponType)
  }
}

function cycleFilter(key: 'isMax' | 'isPrf' | 'isArcane' | 'hasRefine') {
  const val = filters.value
  if (!val) return

  val[key] = cycleState(val[key])
}
</script>

<style lang="scss" scoped>
.width-stat-headers {
  flex: 0 0 50px;
}
</style>
