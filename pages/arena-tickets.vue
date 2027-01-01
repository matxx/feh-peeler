<template>
  <div class="pa-3">
    <TheWarningAboutLocalStorage class="mb-3" />

    <div class="d-flex align-center mb-3">
      <v-btn
        v-tooltip="t('global.reset')"
        icon
        size="x-small"
        class="mr-3"
        @click="confirmReset"
      >
        <v-icon>mdi-restart</v-icon>
      </v-btn>

      <v-spacer />

      <AppDownloadUpload
        :payload="payloadToSave"
        file-name="Arena Tickets.json"
        @uploaded="updateData"
      />

      <AppLocalstorageSaveStates
        :local-storage-key="LOCAL_STORAGE_KEY"
        :payload="payloadToSave"
        @loaded="updateData"
      />
    </div>

    <!-- lg+ : 3 columns (card, 4★ SR pool, 4★ SHSR pool) -->
    <!-- md : card alone on 1st line, pools side by side on 2nd line -->
    <v-row justify="center">
      <v-col
        cols="12"
        md="4"
        xl="2"
      >
        <v-card class="mb-6 mb-lg-0">
          <v-card-text>
            <div class="d-flex align-center justify-center mb-3">
              <span>
                {{ t(`arenaTickets.modes.${MODE_SKILLS}`) }}
              </span>
              <v-switch
                v-model="mode"
                :true-value="MODE_UNITS"
                :false-value="MODE_SKILLS"
                color="primary"
                base-color="primary"
                density="compact"
                hide-details
                :aria-label="t('arenaTickets.modeSwitch')"
                class="mx-3 flex-grow-0"
              />
              <span>
                {{ t(`arenaTickets.modes.${MODE_UNITS}`) }}
              </span>
            </div>

            <!-- "key" is changed to clear the select once an item is added -->
            <AppSelectSkill
              v-if="mode === MODE_SKILLS"
              :key="`skill-${selectKey}`"
              :label="t('arenaTickets.addSkill')"
              :allowed-ids="addableSkillIds"
              without-thumbnail
              @update:model-value="addSkill"
            />
            <AppSelectUnit
              v-else
              :key="`unit-${selectKey}`"
              :label="t('arenaTickets.addUnit')"
              :allowed-ids="selectableUnitIds"
              :forbidden-ids="wishlistUnitIds"
              without-thumbnail
              @update:model-value="addUnit"
            />

            <div
              v-if="mode === MODE_SKILLS && wishlistSkills.length"
              class="d-flex flex-wrap ga-1 mt-3"
            >
              <v-chip
                v-for="skill in wishlistSkills"
                :key="skill.id"
                closable
                size="small"
                @click="storeGlobals.showSkill(skill.id)"
                @click:close="removeSkill(skill.id)"
              >
                <SkillImg
                  :skill="skill"
                  :size="16"
                  class="mr-1"
                />
                {{ skill.name }}
              </v-chip>
            </div>
            <div
              v-if="mode === MODE_UNITS && wishlistUnits.length"
              class="d-flex flex-wrap ga-1 mt-3"
            >
              <v-chip
                v-for="unit in wishlistUnits"
                :key="unit.id"
                closable
                size="small"
                @click="storeGlobals.showUnit(unit.id)"
                @click:close="removeUnit(unit.id)"
              >
                <img
                  :src="unit.image_url_for_portrait"
                  :alt="unit.full_name"
                  :height="16"
                  :width="16"
                  class="mr-1"
                />
                {{ unit.abbreviated_name }}
              </v-chip>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- line break on md -->
      <div class="w-100 d-lg-none" />

      <v-col
        v-for="pool in POOLS"
        :key="pool"
        cols="12"
        md="6"
        lg="4"
        xl="5"
      >
        <h3 class="text-h5 d-flex align-center ga-2 mb-3">
          <UnitSource
            :availability="pool"
            :tile-size="30"
          />
          {{ t(`arenaTickets.pools.${pool}`) }}
        </h3>

        <ArenaTicketsPool
          :availability="pool"
          :units="wantedUnitsByPool[pool]"
          :is-loading="isLoading"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import uniq from 'lodash-es/uniq'
import compact from 'lodash-es/compact'

import type { IUnit, UnitId } from '~/utils/types/units'
import {
  SKILL_CATEGORIES_WITHOUT_OWNERS,
  type SkillId,
} from '~/utils/types/skills'
import type { Availability } from '~/utils/types/units-availabilities'
import type { IndexedBy } from '~/utils/functions/typeSafe'
import { objectFromEntries } from '~/utils/functions/typeSafe'
import {
  MODE_SKILLS,
  MODE_UNITS,
  POOLS,
  LOCAL_STORAGE_KEY,
  CURRENT_PAYLOAD_VERSION,
  type Mode,
  type IPayloadToSaveV1,
} from '~/utils/types/arena-tickets'

const { t } = useI18n()
const storeGlobals = useStoreGlobals()

const storeDataUnits = useStoreDataUnits()
const storeDataSkills = useStoreDataSkills()
const storeDataSkillsUnits = useStoreDataSkillsUnits()
const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()
const { isLoading: isLoadingStores } = useDataStores([
  storeDataUnits,
  storeDataSkills,
  storeDataSkillsUnits,
  storeDataUnitsAvailabilities,
])
const isLoading = computed(
  () => isLoadingStores.value || isLoadingStorage.value,
)

const mode = ref<Mode>(MODE_SKILLS)
const wishlistSkillIds = ref<SkillId[]>([])
const wishlistUnitIds = ref<UnitId[]>([])

// pools

const poolByUnitId = computed(() => {
  const res: IndexedBy<UnitId, Availability> = {}
  POOLS.forEach((pool) => {
    ;(storeDataUnits.unitsByAvailability[pool] || []).forEach((unit) => {
      res[unit.id] = pool
    })
  })
  return res
})
// units of both pools
const selectableUnitIds = computed(() =>
  storeDataUnits.sortedUnitIds.filter((id) => !!poolByUnitId.value[id]),
)

// "key" of the selects, changed to clear them once an item is added
const selectKey = ref(0)

// mode "skills"

// inheritable skills (no PRF, no refine, no sacred seal, no captain skill)
// NB : sacred seals are duplicates of A/B/C skills (with another ID)
const selectableSkillIds = computed(() =>
  storeDataSkills.sortedSkillIds.filter((id) => {
    const skill = storeDataSkills.skillsById[id]
    return (
      !!skill &&
      !skill.is_prf &&
      !skill.base_id &&
      !SKILL_CATEGORIES_WITHOUT_OWNERS.includes(skill.category)
    )
  }),
)
const addableSkillIds = computed(() =>
  selectableSkillIds.value.filter((id) => !wishlistSkillIds.value.includes(id)),
)

const wishlistSkills = computed(() =>
  compact(wishlistSkillIds.value.map((id) => storeDataSkills.skillsById[id])),
)
function addSkill(skillId?: SkillId | null) {
  if (!skillId) return

  if (!wishlistSkillIds.value.includes(skillId)) {
    wishlistSkillIds.value.push(skillId)
  }
  selectKey.value += 1
}
function removeSkill(skillId: SkillId) {
  wishlistSkillIds.value = wishlistSkillIds.value.filter((id) => id !== skillId)
}

// units having at least one of the skills
const skillsUnitIds = computed(() =>
  uniq(
    wishlistSkillIds.value.flatMap(
      (skillId) =>
        Object.keys(
          storeDataSkillsUnits.byUnitIdBySkillId[skillId] || {},
        ) as UnitId[],
    ),
  ),
)

// mode "units"

const wishlistUnits = computed(() =>
  compact(wishlistUnitIds.value.map((id) => storeDataUnits.unitsById[id])),
)
function addUnit(unitId?: UnitId | null) {
  if (!unitId) return

  if (!wishlistUnitIds.value.includes(unitId)) {
    wishlistUnitIds.value.push(unitId)
  }
  selectKey.value += 1
}
function removeUnit(unitId: UnitId) {
  wishlistUnitIds.value = wishlistUnitIds.value.filter((id) => id !== unitId)
}

function confirmReset() {
  if (!confirm(t('arenaTickets.confirmReset'))) return

  wishlistSkillIds.value = []
  wishlistUnitIds.value = []
}

// wanted units

const wantedUnitIds = computed(() =>
  mode.value === MODE_SKILLS ? skillsUnitIds.value : wishlistUnitIds.value,
)
const wantedUnitsByPool = computed<IndexedBy<Availability, IUnit[]>>(() => {
  const units = compact(
    wantedUnitIds.value.map((id) => storeDataUnits.unitsById[id]),
  )
  return objectFromEntries(
    POOLS.map((pool) => [
      pool,
      units.filter((unit) => poolByUnitId.value[unit.id] === pool),
    ]),
  )
})

// local storage

const {
  isLoading: isLoadingStorage,
  storeOnUpdate,
  updateOnMounted,
} = useLocalStorage(LOCAL_STORAGE_KEY)

const payloadToSave = computed<IPayloadToSaveV1>(() => ({
  version: CURRENT_PAYLOAD_VERSION,
  mode: mode.value,
  wishlistSkillIds: wishlistSkillIds.value,
  wishlistUnitIds: wishlistUnitIds.value,
}))
storeOnUpdate(payloadToSave)
updateOnMounted(updateData)

const isArrayOfIds = (ids: unknown): ids is string[] =>
  Array.isArray(ids) && ids.every((id) => typeof id === 'string')

function updateData(data: IPayloadToSaveV1) {
  if (data.version !== CURRENT_PAYLOAD_VERSION)
    throw new Error('unknown version')
  if (!isArrayOfIds(data.wishlistUnitIds))
    throw new Error('invalid units wishlist')
  // "wishlistSkillIds" is missing in data saved before it was added
  if (
    data.wishlistSkillIds !== undefined &&
    !isArrayOfIds(data.wishlistSkillIds)
  )
    throw new Error('invalid skills wishlist')

  wishlistUnitIds.value = uniq(data.wishlistUnitIds)
  wishlistSkillIds.value = uniq(data.wishlistSkillIds || [])
  // "mode" is missing in data saved before it was added
  if (data.mode === MODE_SKILLS || data.mode === MODE_UNITS)
    mode.value = data.mode
}
</script>
