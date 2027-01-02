<!-- what a skill gives: a status, stats or a cooldown -->
<template>
  <BattleSimStatus
    v-if="event.type === 'status'"
    :name="event.status"
    :size="24"
  />
  <span v-else-if="event.type === 'stats_changed'">{{ stats }}</span>
  <BattleSimCooldownChange
    v-else
    :change="event.to - event.from"
    :team="team"
  />
</template>

<script setup lang="ts">
import uniq from 'lodash-es/uniq'
import type { CombatStat, Team } from 'feh-battle-simulator'

import type { GiftEvent } from '~/utils/functions/battleEvents'

const { t } = useI18n()

// the team is the one of the units which get it
const props = defineProps<{ event: GiftEvent; team?: Team }>()

// "Atk-6, Spd/Res-7"
const stats = computed(() => {
  if (props.event.type !== 'stats_changed') return undefined

  const { kind } = props.event
  const sign = kind === 'penalty' ? '-' : '+'
  const entries = Object.entries(props.event.stats)
  const text = uniq(entries.map(([, value]) => value))
    .map((value) => {
      const names = entries
        .filter(([, v]) => v === value)
        .map(([stat]) => t(`battleSimulator.stats.${stat as CombatStat}`))
      return `${names.join('/')}${sign}${value}`
    })
    .join(', ')
  return kind === 'great_talent'
    ? t('battleSimulator.log.greatTalent', { stats: text })
    : text
})
</script>
