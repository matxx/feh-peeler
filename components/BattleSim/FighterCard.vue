<template>
  <v-card
    v-if="hero"
    :variant="selected ? 'tonal' : 'outlined'"
    :color="selected ? TEAM_COLORS[fighter.team] : undefined"
    class="mb-2"
  >
    <v-card-text class="pa-2">
      <div class="d-flex align-center">
        <CompoUnitThumbnail
          v-if="unit"
          :unit="unit"
          :size="40"
          :size-corner="16"
          :margin="6"
          class="cursor-pointer"
          @click="storeGlobals.showUnit(unit.id)"
        />
        <AppIconWeaponType
          v-else
          :weapon-type="weaponTypeOf(hero)"
          :size="28"
          class="ma-3"
        />
        <button
          type="button"
          class="text-left flex-grow-1"
          :aria-pressed="selected"
          @click="$emit('select')"
        >
          <span class="d-block">
            {{ unit?.nameForDisplay ?? hero.name }}
            <span v-if="build.merges">+{{ build.merges }}</span>
          </span>
          <span
            v-if="isBelowMax"
            class="d-block text-caption"
          >
            {{ t('battleSimulator.rarityAndLevel', { rarity, level }) }}
          </span>
          <span class="text-caption text-medium-emphasis">{{ statsText }}</span>
        </button>
        <v-btn
          v-tooltip="t(`battleSimulator.reserve.help.${mode}`)"
          :icon="fighter.isReserve ? 'mdi-account-clock' : 'mdi-map-marker'"
          :aria-label="t('battleSimulator.reserve.label')"
          :aria-pressed="!!fighter.isReserve"
          size="x-small"
          variant="text"
          @click="$emit('update:reserve', !fighter.isReserve)"
        />
        <v-btn
          v-tooltip="t('battleSimulator.skills')"
          :icon="isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          :aria-label="t('battleSimulator.skills')"
          :aria-expanded="isOpen"
          size="x-small"
          variant="text"
          @click="isOpen = !isOpen"
        />
        <v-btn
          v-tooltip="t('battleSimulator.remove')"
          icon="mdi-close"
          :aria-label="t('battleSimulator.remove')"
          size="x-small"
          variant="text"
          @click="$emit('remove')"
        />
      </div>

      <!-- as high with or without the text of the reserve -->
      <div class="actions d-flex flex-wrap align-center ga-1 mt-1">
        <v-btn
          v-for="kit in fighter.baseStats ? [] : KITS"
          :key="kit"
          v-tooltip="t(`battleSimulator.kits.${kit}.help`)"
          size="x-small"
          :variant="
            isSameSkillSet(kits[kit], fighter.skills) ? 'flat' : 'tonal'
          "
          :color="
            isSameSkillSet(kits[kit], fighter.skills) ? 'primary' : undefined
          "
          :disabled="Object.keys(kits[kit]).length === 0"
          @click="$emit('update:skills', { ...kits[kit] })"
        >
          {{ t(`battleSimulator.kits.${kit}.label`) }}
        </v-btn>
        <span
          v-if="reserveText"
          v-tooltip:top="reserveText"
          class="reserve text-caption text-right text-truncate"
          data-test="reserve"
        >
          {{ reserveText }}
        </span>
        <v-spacer v-else />
        <BattleSimMissingEffects
          :database="database"
          :skill-ids="skillIds"
        />
      </div>

      <div
        v-if="isOpen && fighter.baseStats"
        class="mt-2 text-caption"
      >
        <p>{{ t('battleSimulator.gameMaps.unit') }}</p>
        <ul class="pl-4">
          <li
            v-for="id in skillIds"
            :key="id"
          >
            {{ database.skill(id).name }}
          </li>
        </ul>
      </div>
      <div
        v-else-if="isOpen"
        class="mt-2"
      >
        <BattleSimBuild
          :build="build"
          :hero="hero"
          :database="database"
          :taken-emblems="takenEmblems"
          :taken-chosen="takenChosen"
          class="mb-2"
          @update:build="$emit('update:build', $event)"
        />
        <BattleSimPartner
          :fighter-id="fighter.id"
          :support="support"
          :items-for-partners="itemsForPartners"
          :ranks="supportRanks"
          class="mb-2"
          @update:support="$emit('update:support', $event)"
        />
        <AppSelectSkill
          v-for="category in SKILL_CATEGORIES"
          :key="category"
          :model-value="skillIn(category as Slot)"
          :skill-category="category"
          :unit="unit"
          :placeholder="t(`skillsList.tabs.${category}`)"
          clearable
          class="mb-1"
          @update:model-value="updateSkill(category as Slot, $event)"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import {
  MAX_LEVEL,
  MAX_RARITY,
  STATS,
  type AllySupport,
  type Build,
  type Database,
  type Engine,
  type KitName,
  type SkillSet,
  type Slot,
  type Stats,
  type SupportRank,
} from 'feh-battle-simulator'

import {
  KITS,
  type BattleMode,
  type IFighter,
} from '~/utils/types/battle-simulator'
import { TEAM_COLORS } from '~/utils/data/battle-simulator'
import { SKILL_CATEGORIES, type SkillId } from '~/utils/types/skills'
import {
  isSameSkillSet,
  weaponTypeOf,
} from '~/utils/functions/battle-simulator'
import { objectFromEntries } from '~/utils/functions/typeSafe'

const { t } = useI18n()
const storeGlobals = useStoreGlobals()
const storeDataUnits = useStoreDataUnits()

const emit = defineEmits<{
  select: []
  remove: []
  'update:skills': [skills: SkillSet]
  'update:build': [build: Build]
  'update:support': [support?: AllySupport]
  'update:reserve': [isReserve: boolean]
}>()
const props = defineProps<{
  fighter: IFighter
  mode: BattleMode
  database: Database
  engine: Engine
  // from the Legendary and Mythic heroes of its team
  allyBoosts: Stats
  takenEmblems: string[]
  takenChosen: string[]
  // with its support partner
  support?: AllySupport
  itemsForPartners: { value: string; title: string }[]
  supportRanks: SupportRank[]
  selected: boolean
}>()

const isOpen = ref(false)

// a generic enemy is not one of them
const unit = computed(() => storeDataUnits.unitsById[props.fighter.heroId])
const hero = computed(() => props.database.heroes.get(props.fighter.heroId))
const kits = computed<Record<KitName, SkillSet>>(() =>
  objectFromEntries(
    KITS.map((kit) => [kit, props.database.kit(props.fighter.heroId, kit)]),
  ),
)
const build = computed<Build>(() => props.fighter.build ?? {})
const rarity = computed(() => build.value.rarity ?? MAX_RARITY)
const level = computed(() => build.value.level ?? MAX_LEVEL)
const isBelowMax = computed(
  () => rarity.value < MAX_RARITY || level.value < MAX_LEVEL,
)
// an Emblem Hero enhances a Special
const skillIds = computed(() => {
  const { skills } = props.fighter
  const { engage } = build.value
  const emblemSkill =
    skills.special && engage && props.database.hero(engage.hero).emblemSkill
  return [...Object.values(skills), ...(emblemSkill ? [emblemSkill] : [])]
})
const statsText = computed(() => {
  const { heroId, skills, baseStats } = props.fighter
  const stats = props.engine.stats(heroId, skills, build.value, baseStats)
  return STATS.map((stat) => stats[stat] + props.allyBoosts[stat]).join(' / ')
})

const reserveText = computed(() => {
  const { isReserve, turn } = props.fighter
  if (!isReserve) return undefined

  return turn
    ? t('battleSimulator.reserve.turn', { turn })
    : t(`battleSimulator.reserve.state.${props.mode}`)
})

const skillIn = (slot: Slot) =>
  props.fighter.skills[slot] as SkillId | undefined

function updateSkill(slot: Slot, skillId?: SkillId | null) {
  const { [slot]: _previous, ...others } = props.fighter.skills
  emit('update:skills', skillId ? { ...others, [slot]: skillId } : others)
}
</script>

<style lang="scss" scoped>
.actions {
  min-height: 20px;
}
// shortened rather than on another line
.reserve {
  flex: 1 1 0;
  min-width: 0;
}
</style>
