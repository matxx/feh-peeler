<template>
  <v-card
    class="mb-3"
    data-test="unit-state"
  >
    <v-card-title
      class="d-flex align-center ga-2"
      :class="`bg-${TEAM_COLORS[unit.team]}`"
    >
      <span class="text-truncate">{{ unit.name }}</span>
      <v-spacer />
      <span
        v-if="unit.acted"
        class="text-body-2 flex-shrink-0"
        data-test="acted"
      >
        {{ t('battleSimulator.acted') }}
      </span>
    </v-card-title>
    <v-card-text class="pa-3">
      <div class="d-flex flex-wrap align-center ga-3">
        <span>
          {{ t('battleSimulator.stats.hp') }}
          <b>{{ unit.hp }}</b> / {{ unit.stats.hp }}
        </span>
        <span
          v-if="unit.cooldown !== null"
          class="d-inline-flex align-center"
          data-test="cooldown"
        >
          <BattleSimCooldown />
          <BattleSimCooldown
            v-if="unit.cooldown > 0"
            :value="unit.cooldown"
          />
        </span>
      </div>
      <div class="d-flex flex-wrap ga-3">
        <span
          v-for="stat in COMBAT_STATS"
          :key="stat"
        >
          {{ t(`battleSimulator.stats.${stat}`) }}
          <b>{{ unit.stats[stat] }}</b>
          <span
            v-if="unit.bonuses[stat]"
            class="text-blue"
          >
            +{{ unit.bonuses[stat] }}
          </span>
          <span
            v-if="unit.penalties[stat]"
            class="text-red"
          >
            -{{ unit.penalties[stat] }}
          </span>
        </span>
      </div>

      <div
        v-if="unit.positiveStatuses.length + unit.negativeStatuses.length > 0"
        class="d-flex flex-wrap ga-1 mt-2"
      >
        <BattleSimStatus
          v-for="status in [...unit.positiveStatuses, ...unit.negativeStatuses]"
          :key="status"
          :name="status"
        />
      </div>

      <div class="d-flex flex-wrap align-center ga-1 mt-2">
        <v-chip
          v-for="skill in skills"
          :key="skill.id"
          size="small"
          @click="storeGlobals.showSkill(skill.id)"
        >
          <SkillImg
            :skill="skill"
            :size="16"
            class="mr-1"
          />
          {{ skill.name }}
        </v-chip>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { COMBAT_STATS, type UnitState } from 'feh-battle-simulator'
import compact from 'lodash-es/compact'

import { TEAM_COLORS } from '~/utils/data/battle-simulator'
import type { SkillId } from '~/utils/types/skills'

const { t } = useI18n()
const storeGlobals = useStoreGlobals()
const storeDataSkills = useStoreDataSkills()

const props = defineProps<{ unit: UnitState }>()

const skills = computed(() =>
  compact(
    Object.values(props.unit.skills).map(
      (id) => storeDataSkills.skillsById[id as SkillId],
    ),
  ),
)
</script>
