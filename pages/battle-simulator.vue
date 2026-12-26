<template>
  <div class="pa-3">
    <TheWarningAboutLocalStorage class="mb-3" />

    <div class="d-flex flex-wrap align-center ga-2 mb-3">
      <template v-if="battle.state.value">
        <h2 class="text-h6">
          {{
            t(`battleSimulator.log.phase.${battle.state.value.phase}`, {
              turn: battle.state.value.turn,
            })
          }}
        </h2>
        <v-spacer />
        <v-btn
          size="small"
          prepend-icon="mdi-undo"
          :disabled="!battle.canUndo.value"
          @click="battle.undo"
        >
          {{ t('battleSimulator.undo') }}
        </v-btn>
        <v-btn
          size="small"
          prepend-icon="mdi-skip-next"
          @click="battle.endPhase"
        >
          {{ t('battleSimulator.endPhase') }}
        </v-btn>
        <v-btn
          size="small"
          prepend-icon="mdi-pencil"
          @click="battle.stop"
        >
          {{ t('battleSimulator.edit') }}
        </v-btn>
      </template>

      <template v-else>
        <v-btn
          v-tooltip="t('global.reset')"
          icon
          size="x-small"
          :aria-label="t('global.reset')"
          @click="confirmReset"
        >
          <v-icon>mdi-restart</v-icon>
        </v-btn>
        <v-btn
          color="primary"
          prepend-icon="mdi-sword-cross"
          :disabled="!canStart"
          @click="start"
        >
          {{ t('battleSimulator.start') }}
        </v-btn>
        <v-spacer />
        <AppDownloadUpload
          :payload="payloadToSave"
          file-name="Battle.json"
          @uploaded="updateData"
        />
        <AppLocalstorageSaveStates
          :local-storage-key="LOCAL_STORAGE_KEY"
          :payload="payloadToSave"
          @loaded="updateData"
        />
      </template>
    </div>

    <v-progress-linear
      v-if="isLoading"
      indeterminate
    />
    <v-alert
      v-else-if="!database || !engine"
      type="error"
      variant="tonal"
    >
      {{ t('battleSimulator.noData') }}
    </v-alert>

    <template v-else>
      <v-alert
        v-if="battle.errorMessage.value"
        type="error"
        variant="tonal"
        density="compact"
        class="mb-3"
      >
        {{ battle.errorMessage.value }}
      </v-alert>
      <v-alert
        v-if="!battle.state.value && misplaced.length > 0"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-3"
      >
        {{
          t('battleSimulator.misplaced', {
            names: misplaced.map((f) => unitName(f.heroId)).join(', '),
          })
        }}
      </v-alert>

      <v-row>
        <v-col
          cols="12"
          :md="battle.state.value ? 5 : 4"
        >
          <BattleSimBoard
            :map="battle.state.value?.map ?? map"
            :tokens="tokens"
            :veins="battle.state.value?.veins"
            :marks="marks"
            :selected-id="battle.selected.value?.id ?? selectedFighterId"
            @click:space="clickSpace"
          />

          <div
            v-if="!battle.state.value"
            class="mt-3"
          >
            <p class="text-caption mb-2">
              {{
                t(
                  brush
                    ? 'battleSimulator.help.paint'
                    : 'battleSimulator.help.place',
                )
              }}
            </p>
            <div class="d-flex flex-wrap ga-1 mb-3">
              <v-btn
                size="small"
                prepend-icon="mdi-cursor-move"
                :variant="brush ? 'tonal' : 'flat'"
                :color="brush ? undefined : 'primary'"
                @click="brush = undefined"
              >
                {{ t('battleSimulator.placeUnits') }}
              </v-btn>
              <v-btn
                v-for="terrain in TERRAIN_NAMES"
                :key="terrain"
                size="small"
                :prepend-icon="TERRAIN_ICONS[terrain] ?? 'mdi-square-outline'"
                :variant="brush === terrain ? 'flat' : 'tonal'"
                :color="brush === terrain ? 'primary' : undefined"
                @click="brush = terrain"
              >
                {{ t(`battleSimulator.terrains.${terrain}`) }}
              </v-btn>
            </div>
            <div class="d-flex ga-3">
              <v-select
                :model-value="map.width"
                :items="MAP_SIZES"
                :label="t('battleSimulator.width')"
                density="compact"
                hide-details
                @update:model-value="map = resizeMap(map, $event, map.height)"
              />
              <v-select
                :model-value="map.height"
                :items="MAP_SIZES"
                :label="t('battleSimulator.height')"
                density="compact"
                hide-details
                @update:model-value="map = resizeMap(map, map.width, $event)"
              />
            </div>
            <v-select
              v-model="seasons"
              :items="itemsForElements"
              :label="t('battleSimulator.seasons')"
              :hint="t('battleSimulator.help.seasons')"
              persistent-hint
              multiple
              chips
              clearable
              density="compact"
              class="mt-3"
            />
            <v-checkbox
              v-model="isArena"
              :label="t('battleSimulator.arena')"
              :hint="t('battleSimulator.help.arena')"
              persistent-hint
              density="compact"
              class="mt-3"
            />
          </div>
        </v-col>

        <template v-if="battle.state.value">
          <v-col
            cols="12"
            md="7"
          >
            <p
              v-if="!battle.selected.value"
              class="mb-3"
            >
              {{ t('battleSimulator.help.play') }}
            </p>
            <p
              v-else-if="battle.isStyleActive.value"
              class="mb-3"
            >
              {{ t('battleSimulator.help.style') }}
            </p>
            <p
              v-else-if="battle.state.value.canto"
              class="mb-3"
            >
              {{ t('battleSimulator.help.canto') }}
            </p>
            <p
              v-else-if="battle.state.value.cadenza"
              class="mb-3"
            >
              {{ t('battleSimulator.help.cadenza') }}
            </p>

            <div
              v-if="battle.isPlayable.value || battle.canUseDuoSkill.value"
              class="d-flex flex-wrap ga-2 mb-3"
            >
              <v-btn
                v-if="battle.isPlayable.value"
                color="primary"
                @click="battle.confirm"
              >
                {{ confirmText }}
              </v-btn>
              <v-btn
                v-if="battle.canUseStyle.value"
                color="secondary"
                prepend-icon="mdi-swap-horizontal-bold"
                :variant="battle.isStyleActive.value ? 'flat' : 'outlined'"
                :aria-pressed="battle.isStyleActive.value"
                @click="battle.toggleStyle"
              >
                {{ battle.style.value?.name }}
              </v-btn>
              <v-btn
                v-if="battle.canUseDuoSkill.value"
                color="secondary"
                prepend-icon="mdi-account-multiple"
                @click="battle.useDuoSkill"
              >
                {{ duoSkillName }}
              </v-btn>
            </div>

            <BattleSimForecast
              v-if="battle.forecast.value && battle.selected.value && defender"
              :forecast="battle.forecast.value"
              :attacker="battle.selected.value"
              :foe="defender"
              :protected-name="targetUnit?.name"
              :names="names"
            />
            <BattleSimUnitState
              v-if="battle.selected.value"
              :unit="battle.selected.value"
            />
            <BattleSimUnitState
              v-if="defender ?? targetUnit"
              :unit="(defender ?? targetUnit)!"
            />
            <BattleSimLog
              :events="events"
              :names="names"
              :database="database"
            />
          </v-col>
        </template>

        <template v-else>
          <v-col
            v-for="team in TEAMS"
            :key="team"
            cols="12"
            sm="6"
            md="4"
          >
            <h3
              class="text-h6 mb-2"
              :class="`text-${TEAM_COLORS[team]}`"
            >
              {{ t(`battleSimulator.teams.${team}`) }}
            </h3>
            <!-- "key" is changed to clear the select once a unit is added -->
            <AppSelectUnit
              :key="`${team}-${selectKey}`"
              :label="t('battleSimulator.addUnit')"
              without-thumbnail
              class="mb-3"
              @update:model-value="addFighter(team, $event)"
            />
            <BattleSimFighterCard
              v-for="fighter in fightersOf(team)"
              :key="fighter.id"
              :fighter="fighter"
              :database="database"
              :engine="engine"
              :ally-boosts="allyBoosts[fighter.id]!"
              :taken-emblems="takenEmblems(fighter)"
              :taken-chosen="takenChosen(fighter)"
              :support="supportOf(fighter.id)"
              :items-for-partners="itemsForPartners(fighter)"
              :support-ranks="supportRanks(fighter)"
              :selected="fighter.id === selectedFighterId"
              @select="selectFighter(fighter.id)"
              @remove="removeFighter(fighter.id)"
              @update:skills="fighter.skills = $event"
              @update:build="fighter.build = $event"
              @update:support="
                supports = setSupport(activeSupports, fighter.id, $event)
              "
            />
          </v-col>
        </template>
      </v-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import range from 'lodash-es/range'
import { v4 as uuidv4 } from 'uuid'
import {
  buildError,
  entwinedOf,
  SUPPORT_RANKS,
  type AllySupport,
  type BattleMap,
  type Element,
  type Position,
  type Team,
  type Terrain,
} from 'feh-battle-simulator'

import type { IToken, Mark } from '~/components/BattleSim/Board.vue'
import type { UnitId } from '~/utils/types/units'
import {
  CURRENT_PAYLOAD_VERSION,
  KIT_BASE,
  LOCAL_STORAGE_KEY,
  MAP_SIZE_MAX,
  MAP_SIZE_MIN,
  TEAMS,
  TERRAIN_NAMES,
  type IFighter,
  type IPayloadToSaveV1,
} from '~/utils/types/battle-simulator'
import { TEAM_COLORS, TERRAIN_ICONS } from '~/utils/data/battle-simulator'
import {
  canStandOn,
  createMap,
  getActiveSupports,
  getDistance,
  getStartPosition,
  isSamePosition,
  parsePayload,
  resizeMap,
  setSupport,
  toBattleSetup,
} from '~/utils/functions/battle-simulator'

const MAP_SIZES = range(MAP_SIZE_MIN, MAP_SIZE_MAX + 1)

const { t } = useI18n()
const { itemsForElements } = useSelects()
const storeDataUnits = useStoreDataUnits()
const storeSnackbar = useStoreSnackbar()

const { isLoading: isLoadingEngine, database, engine } = useBattleEngine()
const isLoading = computed(
  () => isLoadingEngine.value || isLoadingStorage.value,
)

const unitName = (id: UnitId) =>
  storeDataUnits.unitsById[id]?.nameForDisplay ?? id

// teams & map

const map = ref<BattleMap>(createMap())
const fighters = ref<IFighter[]>([])
// for the blessings and the Chosen Heroes
const seasons = ref<Element[]>([])
const isArena = ref(false)
const supports = ref<AllySupport[]>([])
const selectedFighterId = ref<string>()
// terrain painted by a click, or undefined to place the units
const brush = ref<Terrain>()
// "key" of the selects, changed to clear them once a unit is added
const selectKey = ref(0)

const fightersOf = (team: Team) =>
  fighters.value.filter((fighter) => fighter.team === team)

const allyBoosts = computed(() =>
  Object.fromEntries(
    fighters.value.map((fighter) => [
      fighter.id,
      engine.value!.allyBoosts(
        fighter,
        fightersOf(fighter.team).filter(({ id }) => id !== fighter.id),
        seasons.value,
        isArena.value,
      ),
    ]),
  ),
)

const alliesOf = (fighter: IFighter) =>
  fightersOf(fighter.team).filter(({ id }) => id !== fighter.id)

const takenEmblems = (fighter: IFighter) =>
  alliesOf(fighter).flatMap(({ build }) => build?.engage?.hero ?? [])

const takenChosen = (fighter: IFighter) =>
  alliesOf(fighter).flatMap(({ build }) => build?.chosenBy?.hero ?? [])

const isEntwined = ({ heroId, build }: IFighter) =>
  entwinedOf(database.value!.hero(heroId), build ?? {}) !== null
const activeSupports = computed(() =>
  database.value
    ? getActiveSupports(supports.value, fighters.value, isEntwined)
    : supports.value,
)
const supportOf = (id: string) =>
  activeSupports.value.find(({ units }) => units.includes(id))
const itemsForPartners = (fighter: IFighter) =>
  alliesOf(fighter).map(({ id, heroId }) => ({
    value: id,
    title: unitName(heroId),
  }))
// S+ needs an Entwined Hero, or a Bouquet
function supportRanks(fighter: IFighter) {
  const units: string[] = supportOf(fighter.id)?.units ?? []
  const canBeBest = fighters.value.some(
    (other) => units.includes(other.id) && isEntwined(other),
  )
  return SUPPORT_RANKS.filter((rank) => canBeBest || rank !== 'S+')
}

function addFighter(team: Team, heroId?: UnitId | null) {
  selectKey.value += 1
  if (!heroId || !database.value) return

  const position = getStartPosition(
    map.value,
    team,
    database.value.hero(heroId).moveType,
    fighters.value.map((fighter) => fighter.position),
  )
  if (!position) {
    storeSnackbar.addToast({ text: t('battleSimulator.noFreeSpace') })
    return
  }
  const id = uuidv4()
  fighters.value.push({
    id,
    team,
    heroId,
    skills: database.value.kit(heroId, KIT_BASE),
    position,
  })
  selectFighter(id)
}
function removeFighter(id: string) {
  fighters.value = fighters.value.filter((fighter) => fighter.id !== id)
}
function selectFighter(id: string) {
  selectedFighterId.value = selectedFighterId.value === id ? undefined : id
  brush.value = undefined
}

// the map was changed under them
const misplaced = computed(() =>
  fighters.value.filter(
    ({ heroId, position }) =>
      database.value &&
      !canStandOn(map.value, position, database.value.hero(heroId).moveType),
  ),
)

function confirmReset() {
  if (!confirm(t('battleSimulator.confirmReset'))) return

  map.value = createMap()
  fighters.value = []
  seasons.value = []
  isArena.value = false
  supports.value = []
}

// battle

const battle = useBattle(engine)

const canStart = computed(
  () =>
    !!engine.value &&
    misplaced.value.length === 0 &&
    TEAMS.every((team) => fightersOf(team).length > 0),
)
function start() {
  selectedFighterId.value = undefined
  battle.start(
    toBattleSetup(
      toRaw(map.value),
      toRaw(fighters.value),
      [...seasons.value],
      activeSupports.value,
      isArena.value,
    ),
  )
}

const targetUnit = computed(() => {
  const target = battle.target.value
  if (!target || target.type === 'break') return

  return battle.state.value?.units.find((u) => u.id === target.unit)
})
// another unit than the target when Savior triggers
const defender = computed(() =>
  battle.state.value?.units.find(
    (u) => u.id === battle.forecast.value?.defender.id,
  ),
)
const confirmText = computed(() => {
  const { state, target, planned, selected } = battle
  if (target.value)
    return t(`battleSimulator.actions.${target.value.type}`, {
      name: targetUnit.value?.name,
    })
  if (state.value?.cadenza) return t('battleSimulator.actions.endCadenza')
  if (isSamePosition(planned.value, selected.value?.position))
    return t(`battleSimulator.actions.${state.value?.canto ? 'stay' : 'wait'}`)
  return t('battleSimulator.actions.move')
})

// "Duo Skill" or "Harmonized Skill"
const duoSkillName = computed(() => {
  const id = battle.selected.value?.duoSkill
  return id ? database.value?.skill(id).name : undefined
})

const events = computed(() => battle.steps.value.flatMap((step) => step.events))
const names = computed(() =>
  Object.fromEntries(
    battle.state.value?.units.map((unit) => [unit.id, unit.name]) ?? [],
  ),
)

// board

const tokens = computed<IToken[]>(() => {
  const image = (heroId: UnitId) =>
    storeDataUnits.unitsById[heroId]?.image_url_for_portrait
  if (!battle.state.value)
    return fighters.value.map(({ id, team, heroId, position }) => ({
      id,
      team,
      position,
      name: unitName(heroId),
      image: image(heroId),
    }))

  return battle.state.value.units
    .filter((unit) => unit.hp > 0)
    .map((unit) => ({
      id: unit.id,
      team: unit.team,
      name: unit.name,
      image: image(unit.heroId as UnitId),
      position:
        unit.id === battle.selected.value?.id && battle.planned.value
          ? battle.planned.value
          : unit.position,
      acted: unit.acted && battle.busyId.value !== unit.id,
      hp: unit.hp,
      hpPercent: (100 * unit.hp) / unit.stats.hp,
      cooldown: unit.cooldown ?? undefined,
    }))
})

const marks = computed(() => {
  const { state, selected, reach, isPlayable } = battle
  if (!state.value || !selected.value || !reach.value) return []

  const { moves, attacks, assists, breaks } = reach.value
  const positionOf = (id: string) =>
    state.value!.units.find((u) => u.id === id)!.position
  const mark = (list: Position[], kind: Mark) =>
    list.map((at) => ({ at, mark: kind }))
  const spaces = moves.map(({ to }) => to)
  if (isPlayable.value)
    return [
      ...mark(
        attacks.map((a) => positionOf(a.target)),
        'target',
      ),
      ...mark(
        assists.map((a) => positionOf(a.target)),
        'help',
      ),
      ...mark(
        breaks.map((b) => b.at),
        'target',
      ),
      ...mark(spaces, 'move'),
    ]

  // where it could attack, for a unit which cannot play now
  const { weapon } = selected.value.skills
  const weaponRange = weapon ? database.value!.skill(weapon).range : 0
  const threatened = state.value.map.terrain
    .flatMap((row, y) => row.map((_terrain, x) => ({ x, y })))
    .filter((at) =>
      spaces.some((from) => getDistance(from, at) === weaponRange),
    )
  return weaponRange > 0 ? mark(threatened, 'danger') : []
})

function clickSpace(at: Position) {
  if (battle.state.value) {
    battle.clickSpace(at)
    return
  }
  if (brush.value) {
    map.value.terrain[at.y]![at.x] = brush.value
    return
  }
  const there = fighters.value.find((f) => isSamePosition(f.position, at))
  if (there) {
    selectFighter(there.id)
    return
  }
  const fighter = fighters.value.find((f) => f.id === selectedFighterId.value)
  if (fighter) fighter.position = at
}

// local storage

const {
  isLoading: isLoadingStorage,
  storeOnUpdate,
  updateOnMounted,
} = useLocalStorage(LOCAL_STORAGE_KEY)

const payloadToSave = computed<IPayloadToSaveV1>(() => ({
  version: CURRENT_PAYLOAD_VERSION,
  map: map.value,
  fighters: fighters.value,
  seasons: seasons.value,
  arena: isArena.value,
  supports: activeSupports.value,
}))
storeOnUpdate(payloadToSave)
updateOnMounted(updateData)

function updateData(data: IPayloadToSaveV1) {
  const payload = parsePayload(data)
  map.value = payload.map
  fighters.value = payload.fighters
  seasons.value = payload.seasons ?? []
  isArena.value = payload.arena ?? false
  supports.value = payload.supports ?? []
  selectedFighterId.value = undefined
}

// units or skills which are no more in the data, builds which are not allowed
watch(
  [database, fighters],
  () => {
    if (!database.value) return

    const { heroes, skills } = database.value
    const isKnown = (fighter: IFighter) =>
      heroes.has(fighter.heroId) &&
      Object.values(fighter.skills).every((id) => skills.has(id))
    if (!fighters.value.every(isKnown))
      fighters.value = fighters.value.filter(isKnown)
    fighters.value.forEach((fighter) => {
      const hero = heroes.get(fighter.heroId)
      if (hero && fighter.build && buildError(hero, fighter.build, heroes))
        fighter.build = undefined
    })
  },
  { immediate: true, flush: 'sync' },
)
</script>
