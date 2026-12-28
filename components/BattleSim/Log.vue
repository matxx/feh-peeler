<template>
  <v-card>
    <v-card-title class="text-body-1">
      {{ t('battleSimulator.log.title') }}
    </v-card-title>
    <v-card-text
      class="log overflow-y-auto"
      tabindex="0"
      role="log"
    >
      <div
        v-for="(line, index) in lines"
        :key="index"
        :class="line.isPhase ? 'font-weight-bold mt-2' : 'text-body-2'"
      >
        {{ line.text }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { BattleEvent, CombatStat, Database } from 'feh-battle-simulator'

import type { SkillId } from '~/utils/types/skills'

const { t } = useI18n()
const storeDataSkills = useStoreDataSkills()

const props = defineProps<{
  events: BattleEvent[]
  names: Record<string, string>
  database: Database
}>()

const lines = computed(() =>
  props.events
    .map((event) => ({
      isPhase: event.type === 'phase_started',
      text: describe(event),
    }))
    .reverse(),
)

const spaceText = ({ x, y }: { x: number; y: number }) => `(${x + 1}, ${y + 1})`

// a status can also be the source of an event : it only has a name
function skillName(id: string): string {
  const { skills } = props.database
  return (
    storeDataSkills.skillsById[id as SkillId]?.name ??
    skills.get(id)?.name ??
    id
  )
}

function describe(event: BattleEvent): string {
  const say = (key: string, more: Record<string, unknown> = {}) => {
    const name = 'unit' in event ? props.names[event.unit] : undefined
    const by = 'by' in event ? props.names[event.by] : undefined
    const skill = 'skillId' in event && event.skillId
    const text = t(`battleSimulator.log.${key}`, { name, by, ...more })
    return skill ? `${text} [${skillName(skill)}]` : text
  }

  switch (event.type) {
    case 'phase_started':
      return say(`phase.${event.phase}`, { turn: event.turn })
    case 'reinforcement':
      return say('reinforcement', { at: spaceText(event.at) })
    case 'moved':
      return say('moved', {
        from: spaceText(event.from),
        to: spaceText(event.to),
      })
    case 'savior':
      return say('savior', { ally: props.names[event.protects] })
    case 'combat': {
      const { attacker, defender } = event.forecast
      return say('combat', {
        attacker: props.names[attacker.id],
        foe: props.names[defender.id],
        attackerHp: `${attacker.hpBefore} → ${attacker.hpAfter}`,
        foeHp: `${defender.hpBefore} → ${defender.hpAfter}`,
      })
    }
    case 'stats_changed': {
      const sign = event.kind === 'penalty' ? '-' : '+'
      const stats = Object.entries(event.stats)
        .map(
          ([stat, value]) =>
            `${t(`battleSimulator.stats.${stat as CombatStat}`)}${sign}${value}`,
        )
        .join(', ')
      return say(`stats.${event.kind}`, { stats })
    }
    case 'status':
      return say('status', { status: event.status })
    case 'hp_changed':
      return say('hpChanged', { from: event.from, to: event.to })
    case 'cooldown_changed':
      return say('cooldownChanged', { from: event.from, to: event.to })
    case 'cleansed':
      return say('cleansed')
    case 'transformed':
      return say(event.transformed ? 'transformed' : 'reverted')
    case 'canto':
      return say('canto')
    case 'cadenza':
      return say('cadenza')
    case 'assist':
      return say('assist', { target: props.names[event.target] })
    case 'duo':
      return say('duo')
    case 'style':
      return say('style', { style: event.style })
    case 'duo_ready':
      return say('duoReady')
    case 'stripped':
      return say('stripped')
    case 'action_ended':
      return say('actionEnded')
    case 'another_action':
      return say('anotherAction')
    case 'attack_cancelled':
      return say('attackCancelled', { target: props.names[event.target] })
    case 'structure_destroyed':
      return say('structureDestroyed', {
        structure: event.name,
        at: spaceText(event.at),
      })
    case 'trap':
      return say(`trap.${event.result}`, {
        trap: `${event.kind} Trap`,
        at: spaceText(event.at),
      })
    case 'base_hit': {
      const result = event.captured
        ? 'captured'
        : event.hp === 0
          ? 'destroyed'
          : event.kind
      return say(`baseHit.${result}`, {
        at: spaceText(event.at),
        hp: event.hp,
      })
    }
    case 'broken':
      return say('broken', { at: spaceText(event.at) })
    case 'vein':
      return say('vein', { vein: event.vein, n: event.at.length })
    case 'vein_broken':
      return say('veinBroken', { vein: event.vein, at: spaceText(event.at) })
    case 'defeated':
      return say('defeated')
  }
}
</script>

<style lang="scss" scoped>
.log {
  max-height: 300px;
}
</style>
