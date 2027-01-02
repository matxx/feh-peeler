<template>
  <div class="pa-3">
    <TheWarningAboutLocalStorage class="mb-3" />

    <div class="d-flex flex-wrap align-center ga-2 mb-3">
      <v-btn
        v-tooltip="t('global.reset')"
        icon
        size="x-small"
        :aria-label="t('global.reset')"
        @click="confirmReset"
      >
        <v-icon>mdi-restart</v-icon>
      </v-btn>
      <template v-if="battle.state.value">
        <v-chip
          v-if="turnLimit"
          size="small"
        >
          {{ t('battleSimulator.turnLimit', { n: turnLimit }) }}
        </v-chip>
        <v-chip
          v-if="winner"
          size="small"
          :color="TEAM_COLORS[winner]"
          variant="flat"
        >
          {{ t(`battleSimulator.winner.${winner}`) }}
        </v-chip>
      </template>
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

      <v-alert
        v-if="leftOut.length > 0"
        type="info"
        variant="tonal"
        density="compact"
        class="mb-3"
      >
        {{
          t('battleSimulator.tooManyReserves', {
            names: leftOut.map((f) => unitName(f.heroId)).join(', '),
          })
        }}
      </v-alert>

      <v-row>
        <v-col
          cols="12"
          md="4"
        >
          <h3 class="text-h6 text-truncate mb-2">
            {{ t('battleSimulator.map') }}
            <template v-if="battle.state.value">
              -
              {{
                t(`battleSimulator.log.phase.${battle.state.value.phase}`, {
                  turn: battle.state.value.turn,
                })
              }}
            </template>
          </h3>
          <!-- as high during a battle, for the map to stay where it is -->
          <div
            v-if="battle.state.value"
            class="d-flex flex-wrap ga-1 mb-3"
            data-test="actions"
          >
            <BattleSimIconButton
              icon="mdi-stop"
              :label="t('battleSimulator.edit')"
              color="red"
              min-width="48"
              @click="battle.stop"
            />
            <BattleSimIconButton
              v-if="battle.isPlayable.value"
              :icon="ACTION_ICONS[actionType]"
              :label="actionText"
              color="primary"
              data-test="confirm"
              @click="battle.confirm"
            />
            <!-- without a target, the button above does it -->
            <BattleSimIconButton
              v-if="battle.state.value.cadenza && battle.target.value"
              :icon="ACTION_ICONS.endCadenza"
              :label="t('battleSimulator.actions.endCadenza')"
              variant="tonal"
              @click="battle.endCadenza"
            />
            <BattleSimActionButton
              v-if="battle.canUseStyle.value && battle.style.value"
              v-bind="STYLE_BUTTON"
              :frame="
                battle.isStyleActive.value
                  ? 'Btn_Style.2.png'
                  : STYLE_BUTTON.frame
              "
              :label="battle.style.value.name"
              :aria-pressed="battle.isStyleActive.value"
              @click="battle.toggleStyle"
            />
            <BattleSimActionButton
              v-if="battle.canUseDuoSkill.value && duoSkillName"
              v-bind="duoButtonOf(battle.selected.value!.heroId as UnitId)"
              :label="duoSkillName"
              @click="battle.useDuoSkill"
            />
            <v-spacer />
            <BattleSimIconButton
              icon="mdi-undo"
              :label="t('battleSimulator.undo')"
              variant="tonal"
              :disabled="!battle.canUndo.value"
              @click="battle.undo"
            />
            <BattleSimIconButton
              icon="mdi-skip-next"
              :label="t('battleSimulator.endPhase')"
              variant="tonal"
              @click="battle.endPhase"
            />
          </div>
          <div
            v-else
            class="d-flex ga-2 mb-3"
          >
            <BattleSimIconButton
              icon="mdi-sword-cross"
              :label="t('battleSimulator.start')"
              color="primary"
              min-width="48"
              :disabled="!canStart"
              @click="start"
            />
            <v-select
              :model-value="mode"
              :items="itemsForModes"
              :label="t('battleSimulator.mode')"
              hide-details
              density="compact"
              @update:model-value="chooseMode"
            />
            <BattleSimIconButton
              icon="mdi-pencil"
              :label="t('battleSimulator.editMap')"
              min-width="48"
              :variant="isEditing ? 'flat' : 'tonal'"
              :color="isEditing ? 'primary' : undefined"
              :aria-pressed="isEditing"
              @click="toggleEditing"
            />
          </div>
          <p
            v-if="mapGoal"
            class="text-caption mb-2"
          >
            {{ mapGoal }}
          </p>
          <BattleSimBoard
            :map="battle.state.value?.map ?? shownMap"
            :tokens="tokens"
            :veins="battle.state.value?.veins"
            :items="items"
            :marks="marks"
            :selected-id="battle.selected.value?.id ?? selectedFighterId"
            :is-clickable="isClickable"
            @click:space="clickSpace"
          />

          <div
            v-if="!battle.state.value"
            class="mt-3"
          >
            <p
              v-if="mode === MODE_RIVAL_DOMAINS"
              class="text-caption mb-2"
            >
              {{ t('battleSimulator.help.domains') }}
            </p>
            <p
              v-if="gameMap"
              class="mb-2"
              data-test="map-name"
            >
              {{ gameMap.name }}
            </p>
            <v-alert
              v-if="gameMap?.leftOut"
              type="info"
              variant="tonal"
              density="compact"
              class="mb-3"
            >
              {{
                t(
                  'battleSimulator.gameMaps.leftOut',
                  { n: gameMap.leftOut },
                  gameMap.leftOut,
                )
              }}
            </v-alert>
            <BattleSimGameMaps
              :mode="mode"
              class="mb-3"
              @choose="chooseGameMap"
            />
            <v-btn
              v-if="brush"
              size="small"
              variant="tonal"
              prepend-icon="mdi-cursor-move"
              class="mb-3"
              @click="brush = undefined"
            >
              {{ t('battleSimulator.placeUnits') }}
            </v-btn>
            <BattleSimRaidTools
              v-if="mode === MODE_AETHER_RAIDS"
              v-model:brush="brush"
              :structures="structures"
              :traps="traps"
              class="mb-4"
              @update:level="setLevel"
              @remove="clearSpace"
            />
            <div
              ref="editor"
              class="editor"
            >
              <template v-if="isEditing">
                <div class="d-flex flex-wrap ga-1 mb-3">
                  <v-btn
                    v-for="terrain in terrainNames"
                    :key="terrain"
                    size="small"
                    :prepend-icon="
                      TERRAIN_ICONS[terrain] ?? 'mdi-square-outline'
                    "
                    :variant="isPainting(terrain) ? 'flat' : 'tonal'"
                    :color="isPainting(terrain) ? 'primary' : undefined"
                    @click="brush = { type: 'terrain', terrain }"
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
                    @update:model-value="resize($event, map.height)"
                  />
                  <v-select
                    :model-value="map.height"
                    :items="MAP_SIZES"
                    :label="t('battleSimulator.height')"
                    density="compact"
                    hide-details
                    @update:model-value="resize(map.width, $event)"
                  />
                </div>
              </template>
              <!-- what is in use is always shown -->
              <v-select
                v-if="
                  isEditing || mode === MODE_AETHER_RAIDS || seasons.length > 0
                "
                v-model="seasons"
                :items="itemsForElements"
                :label="t('battleSimulator.seasons')"
                hide-details
                multiple
                chips
                clearable
                density="compact"
                class="mt-3"
              />
              <v-checkbox
                v-if="mode === MODE_AETHER_RAIDS"
                v-model="isChaos"
                :label="t('battleSimulator.raid.chaos')"
                hide-details
                density="compact"
                class="mt-3"
              />
              <v-checkbox
                v-if="mode === MODE_STANDARD && (isEditing || isArena)"
                v-model="isArena"
                v-tooltip="t('battleSimulator.help.arena')"
                :label="t('battleSimulator.arena')"
                hide-details
                density="compact"
                class="mt-3"
              />
            </div>
          </div>
        </v-col>

        <template v-if="battle.state.value">
          <v-col
            cols="12"
            md="4"
          >
            <h3 class="text-h6 text-truncate mb-2">
              {{ t('battleSimulator.forecast.title') }}
            </h3>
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
          </v-col>
          <v-col
            cols="12"
            md="4"
          >
            <h3 class="text-h6 mb-2">{{ t('battleSimulator.log.title') }}</h3>
            <BattleSimLog
              :steps="battle.steps.value"
              :units="logUnits"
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
              :mode="mode"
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
              @update:reserve="setReserve(fighter, $event)"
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
import cloneDeep from 'lodash-es/cloneDeep'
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
  type RaidStructure,
  type RaidTrap,
  type Team,
  type Terrain,
  type UnitState,
} from 'feh-battle-simulator'

import type { IBoardItem, IToken, Mark } from '~/components/BattleSim/Board.vue'
import type { UnitId } from '~/utils/types/units'
import {
  BASE_NAMES,
  CURRENT_PAYLOAD_VERSION,
  KIT_BASE,
  LOCAL_STORAGE_KEY,
  MAP_SIZE_MAX,
  MAP_SIZE_MIN,
  MODE_AETHER_RAIDS,
  MODE_RIVAL_DOMAINS,
  MODE_STANDARD,
  MODES,
  TEAM_ENEMY,
  TEAMS,
  TERRAIN_NAMES,
  type BattleMode,
  type Brush,
  type IBattlePlan,
  type IChosenMap,
  type IFighter,
  type ILogUnit,
  type IPayloadToSaveV1,
} from '~/utils/types/battle-simulator'
import {
  ACTION_ICONS,
  DUO_BUTTON,
  HARMONIZED_BUTTON,
  STYLE_BUTTON,
  TEAM_COLORS,
  TERRAIN_ICONS,
  TRAP_ICONS,
  type BattleActionType,
} from '~/utils/data/battle-simulator'
import {
  canStandOn,
  createMap,
  getActiveSupports,
  getDistance,
  getStartPosition,
  isOnMap,
  isSamePosition,
  isSameStructure,
  isSameTrap,
  mapInMode,
  onGameMap,
  parsePayload,
  removeAt,
  resizeMap,
  setSupport,
  structureIcon,
  structureTeam,
  toBattleSetup,
  weaponTypeOf,
} from '~/utils/functions/battle-simulator'

const MAP_SIZES = range(MAP_SIZE_MIN, MAP_SIZE_MAX + 1)

const { t } = useI18n()
const { itemsForElements } = useSelects()
const storeDataUnits = useStoreDataUnits()
const storeSnackbar = useStoreSnackbar()

const { isLoading: isLoadingEngine, database, engine } = useBattleEngine()
// only for the icons and the tooltips: the page works without them
useDataStores([useStoreDataStatuses(), useStoreDataConstants()])
const isLoading = computed(
  () => isLoadingEngine.value || isLoadingStorage.value,
)

const unitName = (id: UnitId) =>
  storeDataUnits.unitsById[id]?.nameForDisplay ??
  database.value?.heroes.get(id)?.name ??
  id

// teams & map

const map = ref<BattleMap>(createMap())
const gameMap = ref<IChosenMap>()
// shows what changes the map
const isEditing = ref(false)
const fighters = ref<IFighter[]>([])
// for the blessings and the Chosen Heroes
const seasons = ref<Element[]>([])
const isArena = ref(false)
const supports = ref<AllySupport[]>([])
const selectedFighterId = ref<string>()
const mode = ref<BattleMode>(MODE_STANDARD)
// Aether Raids
const isChaos = ref(false)
const structures = ref<RaidStructure[]>([])
const traps = ref<RaidTrap[]>([])
// put by a click, or undefined to place the units
const brush = ref<Brush>()
// "brush" is a structure or a trap taken from its space
const isMoving = ref(false)
watch(brush, (value) => {
  if (!value) isMoving.value = false
})
// "key" of the selects, changed to clear them once a unit is added
const selectKey = ref(0)

const fightersOf = (team: Team) =>
  fighters.value.filter((fighter) => fighter.team === team)
const placedFighters = computed(() =>
  fighters.value.filter((fighter) => !fighter.isReserve),
)

const itemsForModes = computed(() =>
  MODES.map((value) => ({ value, title: t(`battleSimulator.modes.${value}`) })),
)
function chooseMode(value: BattleMode) {
  mode.value = value
  brush.value = undefined
}
const editor = useTemplateRef<HTMLElement>('editor')
async function toggleEditing() {
  isEditing.value = !isEditing.value
  brush.value = undefined
  if (!isEditing.value) return

  // it is below the map
  await nextTick()
  editor.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

const mapGoal = computed(() => {
  // the other modes have their own limit
  if (mode.value !== MODE_STANDARD) return undefined

  const { turns, defend } = gameMap.value ?? {}
  if (turns) return t('battleSimulator.gameMaps.turns', { n: turns })
  if (defend) return t('battleSimulator.gameMaps.defend', { n: defend })
  return undefined
})
const storeDataMaps = useStoreDataMaps()
function chooseGameMap(id: string, name: string) {
  const row = storeDataMaps.data?.maps[id]
  if (!row || !database.value) return

  // a team made by hand would be lost
  const isOwn = ({ team, baseStats }: IFighter) =>
    !baseStats && (team === TEAM_ENEMY || row.units.some((unit) => unit.ally))
  if (
    mode.value === MODE_STANDARD &&
    fighters.value.some(isOwn) &&
    !confirm(t('battleSimulator.gameMaps.confirm'))
  )
    return

  const placed = onGameMap(
    toRaw(plan.value),
    { id, name, row },
    database.value,
    uuidv4,
  )
  map.value = placed.map
  gameMap.value = placed.gameMap
  fighters.value = placed.fighters
  structures.value = placed.structures ?? []
  traps.value = placed.traps ?? []
  selectedFighterId.value = undefined
  brush.value = undefined
}

const terrainNames = computed(() =>
  mode.value === MODE_RIVAL_DOMAINS
    ? [...TERRAIN_NAMES, ...BASE_NAMES]
    : TERRAIN_NAMES,
)
const isPainting = (terrain: Terrain) =>
  brush.value?.type === 'terrain' && brush.value.terrain === terrain

// what the other modes have is kept, and not used
const shownMap = computed(() => mapInMode(map.value, mode.value))
const ground = computed(() => ({
  map: shownMap.value,
  gameMap: gameMap.value,
  structures: mode.value === MODE_AETHER_RAIDS ? structures.value : [],
}))

function clearSpace(at: Position) {
  structures.value = removeAt(structures.value, at)
  traps.value = removeAt(traps.value, at)
}
function putBrush(at: Position) {
  if (!brush.value) return

  // structures and traps need a plain
  const terrain = brush.value.type === 'terrain' ? brush.value.terrain : 'plain'
  if (map.value.terrain[at.y]![at.x] !== terrain) {
    if (!isEditing.value) {
      storeSnackbar.addToast({ text: t('battleSimulator.raid.needsPlain') })
      return
    }
    map.value.terrain[at.y]![at.x] = terrain
    // no more the one of the game
    gameMap.value = undefined
  }
  clearSpace(at)
  if (brush.value.type === 'terrain') return

  if (brush.value.type === 'structure') {
    const { item } = brush.value
    structures.value = [
      ...structures.value.filter((s) => !isSameStructure(s, item)),
      { ...item, at },
    ]
  } else {
    const { item } = brush.value
    traps.value = [
      ...traps.value.filter((trap) => !isSameTrap(trap, item)),
      { ...item, at },
    ]
  }
  if (isMoving.value) brush.value = undefined
}
// to put it elsewhere
function pickUp(at: Position): boolean {
  if (mode.value !== MODE_AETHER_RAIDS) return false

  const structure = structures.value.find((s) => isSamePosition(s.at, at))
  const trap = traps.value.find((other) => isSamePosition(other.at, at))
  if (structure) {
    const { at: _at, ...item } = structure
    brush.value = { type: 'structure', item }
  } else if (trap) {
    const { at: _at, ...item } = trap
    brush.value = { type: 'trap', item }
  } else return false

  isMoving.value = true
  return true
}
function setLevel({ type, item }: Exclude<Brush, { type: 'terrain' }>) {
  const { level } = item
  if (type === 'structure')
    structures.value = structures.value.map((s) =>
      isSameStructure(s, item) ? { ...s, level } : s,
    )
  else
    traps.value = traps.value.map((trap) =>
      isSameTrap(trap, item) ? { ...trap, level } : trap,
    )
}
function resize(width: number, height: number) {
  map.value = resizeMap(map.value, width, height)
  gameMap.value = undefined
  structures.value = structures.value.filter(({ at }) => isOnMap(map.value, at))
  traps.value = traps.value.filter(({ at }) => isOnMap(map.value, at))
}

const allyBoosts = computed(() =>
  Object.fromEntries(
    fighters.value.map((fighter) => [
      fighter.id,
      engine.value!.allyBoosts(
        fighter,
        alliesOf(fighter).filter(({ isReserve }) => !isReserve),
        // nothing for the brigades
        fighter.isReserve && mode.value === MODE_RIVAL_DOMAINS
          ? []
          : seasons.value,
        isArena.value && mode.value === MODE_STANDARD,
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

  const position = findSpace(team, heroId)
  if (!position) return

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
function findSpace(team: Team, heroId: UnitId): Position | undefined {
  const position = getStartPosition(
    ground.value,
    team,
    database.value!.hero(heroId).moveType,
    placedFighters.value.map((fighter) => fighter.position),
  )
  if (!position)
    storeSnackbar.addToast({ text: t('battleSimulator.noFreeSpace') })
  return position
}
// back on its previous space when it can
function setReserve(fighter: IFighter, isReserve: boolean) {
  // it does not wait for its turn any more
  fighter.turn = undefined
  if (!isReserve) {
    const { heroId, position, team } = fighter
    const isFree =
      !placedFighters.value.some((f) => isSamePosition(f.position, position)) &&
      canStandOn(
        ground.value,
        position,
        database.value!.hero(heroId).moveType,
        team,
      )
    const space = isFree ? position : findSpace(team, heroId)
    if (!space) return

    fighter.position = space
  }
  fighter.isReserve = isReserve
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
  placedFighters.value.filter(
    ({ heroId, position, team }) =>
      database.value &&
      !canStandOn(
        ground.value,
        position,
        database.value.hero(heroId).moveType,
        team,
      ),
  ),
)
// a Calling Circle calls only one hero
const leftOut = computed(() =>
  mode.value === MODE_AETHER_RAIDS
    ? TEAMS.flatMap((team) =>
        fightersOf(team)
          .filter(({ isReserve, turn }) => isReserve && !turn)
          .slice(1),
      )
    : [],
)

function confirmReset() {
  if (!confirm(t('battleSimulator.confirmReset'))) return

  battle.stop()
  map.value = createMap()
  gameMap.value = undefined
  isEditing.value = false
  fighters.value = []
  seasons.value = []
  isArena.value = false
  supports.value = []
  chooseMode(MODE_STANDARD)
  isChaos.value = false
  structures.value = []
  traps.value = []
}

const plan = computed<IBattlePlan>(() => ({
  map: map.value,
  gameMap: gameMap.value,
  fighters: fighters.value,
  mode: mode.value,
  seasons: seasons.value,
  arena: isArena.value,
  supports: activeSupports.value,
  chaos: isChaos.value,
  structures: structures.value,
  traps: traps.value,
}))

// battle

const battle = useBattle(engine)

const canStart = computed(
  () =>
    !!engine.value &&
    misplaced.value.length === 0 &&
    TEAMS.every((team) =>
      placedFighters.value.some((fighter) => fighter.team === team),
    ),
)
function start() {
  selectedFighterId.value = undefined
  // the engine cannot clone reactive objects
  battle.start(toBattleSetup(cloneDeep(plan.value)))
}

// why it could not start may be solved
watch(plan, () => {
  if (!battle.state.value) battle.errorMessage.value = undefined
})

const turnLimit = computed(() => {
  const { raid, domains } = battle.state.value ?? {}
  return raid?.turnLimit ?? domains?.turnLimit
})
const winner = computed(() => battle.state.value?.domains?.winner)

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
const actionType = computed<BattleActionType>(() => {
  const { state, target, planned, selected } = battle
  if (target.value) return target.value.type
  if (state.value?.cadenza) return 'endCadenza'
  if (selected.value && !isSamePosition(planned.value, selected.value.position))
    return 'move'
  return state.value?.canto ? 'stay' : 'wait'
})
const actionText = computed(() =>
  t(`battleSimulator.actions.${actionType.value}`, {
    name: targetUnit.value?.name,
  }),
)

// "Duo Skill" or "Harmonized Skill"
const duoSkillName = computed(() => {
  const id = battle.selected.value?.duoSkill
  return id ? database.value?.skill(id).name : undefined
})

const duoButtonOf = (heroId: UnitId) =>
  storeDataUnits.unitsById[heroId]?.is_harmonized
    ? HARMONIZED_BUTTON
    : DUO_BUTTON

const names = computed(() =>
  Object.fromEntries(
    battle.state.value?.units.map((unit) => [unit.id, unit.name]) ?? [],
  ),
)

// board

const portraitOf = (heroId: UnitId) =>
  storeDataUnits.unitsById[heroId]?.image_url_for_portrait
// a generic enemy has no portrait
function enemyWeaponOf(heroId: UnitId) {
  const hero = database.value?.heroes.get(heroId)
  return hero?.isEnemy ? weaponTypeOf(hero) : undefined
}

const logUnits = computed<Record<string, ILogUnit>>(() =>
  Object.fromEntries(
    battle.state.value?.units.map(({ id, name, team, heroId }) => [
      id,
      {
        // a generic enemy has no page
        unitId: storeDataUnits.unitsById[heroId as UnitId]?.id,
        name,
        team,
        image: portraitOf(heroId as UnitId),
        weapon: enemyWeaponOf(heroId as UnitId),
        isHarmonized: storeDataUnits.unitsById[heroId as UnitId]?.is_harmonized,
      },
    ]) ?? [],
  ),
)

function tokenSkill({ id, heroId }: UnitState): IToken['skill'] {
  const skill = battle.availableSkills.value[id]
  if (!skill) return

  const { type, isUsable } = skill
  const button = type === 'style' ? STYLE_BUTTON : duoButtonOf(heroId as UnitId)
  return { ...button, isUsable }
}

const tokens = computed<IToken[]>(() => {
  if (!battle.state.value)
    return placedFighters.value.map(({ id, team, heroId, position }) => ({
      id,
      team,
      position,
      name: unitName(heroId),
      image: portraitOf(heroId),
      weapon: enemyWeaponOf(heroId),
    }))

  return battle.state.value.units
    .filter((unit) => unit.hp > 0)
    .map((unit) => ({
      id: unit.id,
      team: unit.team,
      name: unit.name,
      image: portraitOf(unit.heroId as UnitId),
      weapon: enemyWeaponOf(unit.heroId as UnitId),
      position:
        unit.id === battle.selected.value?.id && battle.planned.value
          ? battle.planned.value
          : unit.position,
      acted: unit.acted && battle.busyId.value !== unit.id,
      hp: unit.hp,
      hpPercent: (100 * unit.hp) / unit.stats.hp,
      cooldown: unit.cooldown ?? undefined,
      skill: tokenSkill(unit),
    }))
})

const items = computed<IBoardItem[]>(() => {
  const state = battle.state.value
  const isRaid = mode.value === MODE_AETHER_RAIDS
  const raid = state
    ? state.raid
    : isRaid && { structures: structures.value, traps: traps.value }
  return [
    ...(raid ? raid.structures : []).map((structure) => ({
      at: structure.at,
      name: structure.name,
      team: structureTeam(structure),
      icon: structureIcon(structure),
    })),
    ...(raid ? raid.traps : [])
      .filter((trap) => !('spent' in trap && trap.spent))
      .map(({ at, kind, decoy }) => ({
        at,
        name: t(
          `battleSimulator.raid.${decoy ? 'falseTraps' : 'traps'}.${kind}`,
        ),
        team: TEAM_ENEMY,
        icon: TRAP_ICONS[kind],
      })),
    // with the hits left
    ...(state?.domains?.bases ?? [])
      .filter(({ hp }) => hp > 0)
      .map(({ at, kind, team, hp }) => {
        const terrain = `${team}_${kind}` as const
        return {
          at,
          name: t(`battleSimulator.terrains.${terrain}`),
          team,
          icon: TERRAIN_ICONS[terrain]!,
          text: `${hp}`,
        }
      }),
  ]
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

// only for the cursor: a click on any other space cancels the selection
function isClickable(at: Position): boolean {
  const isToken = tokens.value.some((u) => isSamePosition(u.position, at))
  if (battle.state.value) {
    // Canto and Cadenza have to end first
    if (isToken && !battle.busyId.value) return true

    return marks.value.some(
      (m) => m.mark !== 'danger' && isSamePosition(m.at, at),
    )
  }
  return (
    isToken ||
    !!brush.value ||
    fighters.value.some(({ id }) => id === selectedFighterId.value) ||
    // the structures and the traps can be moved
    items.value.some((item) => isSamePosition(item.at, at))
  )
}
function clickSpace(at: Position) {
  if (battle.state.value) {
    battle.clickSpace(at)
    return
  }
  if (brush.value) {
    putBrush(at)
    return
  }
  const there = placedFighters.value.find((f) => isSamePosition(f.position, at))
  if (there) {
    selectFighter(there.id)
    return
  }
  if (!selectedFighterId.value && pickUp(at)) return

  const fighter = fighters.value.find((f) => f.id === selectedFighterId.value)
  if (fighter) {
    fighter.position = at
    fighter.isReserve = false
    fighter.turn = undefined
  }
}

// local storage

const {
  isLoading: isLoadingStorage,
  storeOnUpdate,
  updateOnMounted,
} = useLocalStorage(LOCAL_STORAGE_KEY)

const payloadToSave = computed<IPayloadToSaveV1>(() => ({
  version: CURRENT_PAYLOAD_VERSION,
  ...plan.value,
}))
storeOnUpdate(payloadToSave)
updateOnMounted(updateData)

function updateData(data: IPayloadToSaveV1) {
  const payload = parsePayload(data)
  battle.stop()
  map.value = payload.map
  gameMap.value = payload.gameMap
  fighters.value = payload.fighters
  seasons.value = payload.seasons ?? []
  isArena.value = payload.arena ?? false
  supports.value = payload.supports ?? []
  chooseMode(payload.mode ?? MODE_STANDARD)
  isChaos.value = payload.chaos ?? false
  structures.value = payload.structures ?? []
  traps.value = payload.traps ?? []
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
      // a generic enemy has no other stats
      (!heroes.get(fighter.heroId)!.isEnemy || !!fighter.baseStats) &&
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

<style lang="scss" scoped>
.editor {
  // not against the edges of the window, nor under the header
  scroll-margin: 72px 0 12px;
}
</style>
