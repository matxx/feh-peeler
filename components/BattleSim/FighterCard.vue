<template>
  <v-card
    v-if="unit"
    :variant="selected ? 'tonal' : 'outlined'"
    :color="selected ? TEAM_COLORS[fighter.team] : undefined"
    class="mb-2"
  >
    <v-card-text class="pa-2">
      <div class="d-flex align-center">
        <CompoUnitThumbnail
          :unit="unit"
          :size="40"
          :size-corner="16"
          :margin="6"
          class="cursor-pointer"
          @click="storeGlobals.showUnit(unit.id)"
        />
        <button
          type="button"
          class="text-left flex-grow-1"
          :aria-pressed="selected"
          @click="$emit('select')"
        >
          <span class="d-block">{{ unit.nameForDisplay }}</span>
          <span class="text-caption text-medium-emphasis">{{ statsText }}</span>
        </button>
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

      <div class="d-flex flex-wrap align-center ga-1 mt-1">
        <v-btn
          v-for="kit in KITS"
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
        <v-spacer />
        <BattleSimMissingEffects
          :database="database"
          :skill-ids="Object.values(fighter.skills)"
        />
      </div>

      <div
        v-if="isOpen"
        class="mt-2"
      >
        <AppSelectSkill
          v-for="category in SKILL_CATEGORIES"
          :key="category"
          :model-value="skillIn(category as Slot)"
          :skill-category="category"
          :unit="unit"
          :placeholder="t(`skills.categories.${category}`)"
          clearable
          class="mb-1"
          @update:model-value="updateSkill(category as Slot, $event)"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type {
  Database,
  Engine,
  KitName,
  SkillSet,
  Slot,
} from 'feh-battle-simulator'

import { KITS, type IFighter } from '~/utils/types/battle-simulator'
import { TEAM_COLORS } from '~/utils/data/battle-simulator'
import { SKILL_CATEGORIES, type SkillId } from '~/utils/types/skills'
import { isSameSkillSet } from '~/utils/functions/battle-simulator'
import { objectFromEntries } from '~/utils/functions/typeSafe'

const { t } = useI18n()
const storeGlobals = useStoreGlobals()
const storeDataUnits = useStoreDataUnits()

const emit = defineEmits<{
  select: []
  remove: []
  'update:skills': [skills: SkillSet]
}>()
const props = defineProps<{
  fighter: IFighter
  database: Database
  engine: Engine
  selected: boolean
}>()

const isOpen = ref(false)

const unit = computed(() => storeDataUnits.unitsById[props.fighter.heroId])
const kits = computed<Record<KitName, SkillSet>>(() =>
  objectFromEntries(
    KITS.map((kit) => [kit, props.database.kit(props.fighter.heroId, kit)]),
  ),
)
const statsText = computed(() =>
  Object.values(
    props.engine.stats(props.fighter.heroId, props.fighter.skills),
  ).join(' / '),
)

const skillIn = (slot: Slot) =>
  props.fighter.skills[slot] as SkillId | undefined

function updateSkill(slot: Slot, skillId?: SkillId | null) {
  const { [slot]: _previous, ...others } = props.fighter.skills
  emit('update:skills', skillId ? { ...others, [slot]: skillId } : others)
}
</script>
