<template>
  <v-card
    class="mb-3"
    data-test="forecast"
  >
    <v-row no-gutters>
      <v-col
        v-for="side in sides"
        :key="side.id"
        cols="6"
        class="pa-2 text-center"
        :class="`bg-${TEAM_COLORS[side.team]}`"
      >
        <div class="text-body-2 text-truncate">{{ side.name }}</div>
        <div>
          <span class="text-body-1">{{ side.hpBefore }}</span>
          <v-icon size="small">mdi-arrow-right-thin</v-icon>
          <span class="text-h5">{{ side.hpAfter }}</span>
        </div>
        <div>
          <span data-test="damage">{{ side.shownDamage }}</span>
          <v-chip
            v-if="side.potent"
            size="x-small"
            class="ml-1"
          >
            {{ t('battleSimulator.forecast.potent', { n: side.potent }) }}
          </v-chip>
        </div>
        <div class="text-caption">
          <span v-if="side.triangle === 1">▲</span>
          <span v-if="side.triangle === -1">▼</span>
          <span v-if="side.effective">
            {{ t('battleSimulator.forecast.effective') }}
          </span>
          <span
            v-if="side.cooldownBefore !== null"
            class="d-inline-flex align-center"
            data-test="cooldown"
          >
            <BattleSimCooldown
              :size="20"
              class="mr-1"
            />
            <BattleSimCooldown
              :value="side.cooldownBefore"
              :size="20"
            />
            <v-icon size="small">mdi-arrow-right-thin</v-icon>
            <BattleSimCooldown
              :value="side.cooldownAfter ?? 0"
              :size="20"
            />
          </span>
        </div>
      </v-col>
    </v-row>
    <p
      v-if="forecast.cancelledBy"
      class="pa-2 text-center text-body-2 font-weight-bold"
      data-test="cancelled"
    >
      {{
        t('battleSimulator.forecast.cancelled', {
          reason: forecast.cancelledBy,
        })
      }}
    </p>
    <p
      v-if="forecast.savior"
      class="pa-2 text-center text-body-2"
      data-test="savior"
    >
      {{
        t('battleSimulator.forecast.savior', {
          name: foe.name,
          ally: protectedName,
        })
      }}
      <span v-if="forecast.savior.hpAfter < forecast.savior.hpBefore">
        ({{ forecast.savior.hpBefore }} → {{ forecast.savior.hpAfter }}
        {{ t('battleSimulator.stats.hp') }})
      </span>
    </p>
    <p
      v-if="forecast.splash.length > 0"
      class="pa-2 text-center text-body-2"
      data-test="splash"
    >
      {{ t('battleSimulator.forecast.splash') }}
      <span
        v-for="hit in forecast.splash"
        :key="hit.unit"
        class="d-block"
      >
        {{ names[hit.unit] }} ({{ hit.hpBefore }} → {{ hit.hpAfter }}
        {{ t('battleSimulator.stats.hp') }})
      </span>
    </p>

    <v-card-text class="pa-2">
      <v-table density="compact">
        <tbody>
          <tr
            v-for="stat in COMBAT_STATS"
            :key="stat"
          >
            <td class="text-right">
              {{ forecast.attacker.combatStats[stat] }}
            </td>
            <th
              scope="row"
              class="text-center"
            >
              {{ t(`battleSimulator.stats.${stat}`) }}
            </th>
            <td>{{ forecast.defender.combatStats[stat] }}</td>
          </tr>
        </tbody>
      </v-table>

      <div class="d-flex flex-wrap ga-1 mt-2">
        <v-chip
          v-for="(strike, index) in forecast.sequence"
          :key="index"
          size="small"
          :color="
            TEAM_COLORS[strike.by === attacker.id ? attacker.team : foe.team]
          "
          variant="flat"
        >
          <v-icon
            v-if="strike.special"
            start
            size="small"
          >
            mdi-star-four-points
          </v-icon>
          <v-icon
            v-if="strike.shield"
            start
            size="small"
          >
            mdi-shield
          </v-icon>
          {{ strike.damage }}
        </v-chip>
      </div>

      <v-alert
        v-if="missing.length > 0"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-2"
      >
        <details>
          <summary>
            {{
              t(
                'battleSimulator.forecast.incomplete',
                { n: missing.length },
                missing.length,
              )
            }}
          </summary>
          <ul class="pl-4">
            <li
              v-for="(effect, index) in missing"
              :key="index"
              class="text-caption"
            >
              <b>{{ effect.skill }}</b>
              : {{ effect.text }}
            </li>
          </ul>
        </details>
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import {
  COMBAT_STATS,
  type CombatForecast,
  type UnitState,
} from 'feh-battle-simulator'

import { TEAM_COLORS } from '~/utils/data/battle-simulator'
import {
  isWrongInCombat,
  shownDamage,
} from '~/utils/functions/battle-simulator'

const { t } = useI18n()
const props = defineProps<{
  forecast: CombatForecast
  attacker: UnitState
  foe: UnitState
  // the ally in whose place the foe fights
  protectedName?: string
  // by unit id
  names: Record<string, string>
}>()

const sides = computed(() => {
  // the ally in whose place the foe fights takes this damage
  const isAreaShown = !props.forecast.savior
  return [
    {
      ...props.forecast.attacker,
      shownDamage: shownDamage(props.forecast.attacker, isAreaShown),
      name: props.attacker.name,
      team: props.attacker.team,
    },
    {
      ...props.forecast.defender,
      shownDamage: shownDamage(props.forecast.defender),
      name: props.foe.name,
      team: props.foe.team,
    },
  ]
})
const missing = computed(() => props.forecast.ignored.filter(isWrongInCombat))
</script>
