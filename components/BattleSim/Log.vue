<template>
  <v-card>
    <v-card-text
      ref="log"
      class="log overflow-y-auto"
      tabindex="0"
      role="log"
      @scroll.passive="onScroll"
    >
      <component
        :is="isFoldable ? 'button' : 'div'"
        v-for="{ line, index, isFoldable, isUnfolded } in visibleLines"
        :key="index"
        class="line"
        :class="[
          line.level === 'phase' ? 'font-weight-bold mt-2' : 'text-body-2',
          { 'd-block w-100 text-left': isFoldable },
        ]"
        :type="isFoldable ? 'button' : undefined"
        :aria-expanded="isFoldable ? isUnfolded : undefined"
        :data-test="line.level ? `log-${line.level}` : 'log-line'"
        v-on="isFoldable ? { click: () => toggle(index) } : {}"
      >
        <v-icon
          v-if="line.level === 'title'"
          size="small"
          class="mr-1"
        >
          mdi-subdirectory-arrow-right
        </v-icon>
        <i18n-t
          :keypath="`battleSimulator.log.${line.key}`"
          :plural="line.count"
          scope="global"
        >
          <template
            v-for="(part, name) in line.parts"
            :key="name"
            #[name]
          >
            <span
              v-if="part.units"
              class="d-inline-flex flex-wrap ga-1"
            >
              <BattleSimLogUnit
                v-for="({ unit, cooldowns }, i) in part.units"
                :key="i"
                :unit="unit"
                :cooldowns="cooldowns"
              />
            </span>
            <BattleSimLogSkill
              v-else-if="part.skill"
              v-bind="part.skill"
              :database="database"
            />
            <span
              v-else-if="part.effects"
              class="d-inline-flex flex-wrap align-center ga-1"
            >
              <BattleSimLogEffect
                v-for="(effect, i) in part.effects"
                :key="i"
                :event="effect"
                :team="line.parts.name?.units?.[0]?.unit.team"
              />
            </span>
            <BattleSimTextOnHover
              v-else-if="part.vein"
              :text="part.vein.label"
              is-keyword
              data-test="log-vein"
            >
              <BattleSimVein
                v-bind="part.vein"
                class="vein"
              />
              <template #more>
                <BattleSimVeinHelp :name="part.vein.name" />
              </template>
            </BattleSimTextOnHover>
            <template v-else>{{ part.text }}</template>
          </template>
        </i18n-t>
        <template v-if="line.skill">
          (<BattleSimLogSkill
            v-bind="line.skill"
            :database="database"
          />)
        </template>
        <v-icon
          v-if="isFoldable"
          size="small"
          class="ml-1"
        >
          {{ isUnfolded ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
        </v-icon>
      </component>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import compact from 'lodash-es/compact'
import type { ComponentPublicInstance } from 'vue'
import type { Database, Team } from 'feh-battle-simulator'

import type { Step } from '~/composables/useBattle'
import { TEAM_PLAYER, type ILogUnit } from '~/utils/types/battle-simulator'
import {
  getVeinOwners,
  groupEvents,
  isGift,
  type CooldownChange,
  type EventGroup,
  type EventSection,
  type GiftEvent,
  type VeinEvent,
  toSections,
} from '~/utils/functions/battleEvents'

// px, about half a line
const BOTTOM_MARGIN = 16

interface LogSkill {
  id: string
  isHarmonized?: boolean
}
// a value of the text of a line
interface Part {
  text?: string | number
  units?: { unit: ILogUnit; cooldowns?: CooldownChange[] }[]
  effects?: GiftEvent[]
  vein?: { name: string; team: Team; label: string }
  skill?: LogSkill
}
interface Line {
  key: string
  parts: Record<string, Part>
  // for a text with a plural
  count?: number
  // what follows is its content
  level?: 'phase' | 'title'
  // shown after the text
  skill?: LogSkill
}

const { t } = useI18n()

const props = defineProps<{
  steps: Step[]
  units: Record<string, ILogUnit>
  database: Database
}>()

const lines = computed<Line[]>(() =>
  toSections(props.steps).flatMap(({ title, events }) => [
    ...(title ? [describeTitle(title)] : []),
    ...(title?.type === 'action' && events.length === 0
      ? [{ key: 'waits', parts: { name: unitPart(title.unit) } }]
      : groupEvents(events).map(describe)),
  ]),
)

const spaceText = ({ x, y }: { x: number; y: number }) => `(${x + 1}, ${y + 1})`

function unitsPart(
  ids: string[],
  cooldowns: EventGroup['cooldowns'] = {},
): Part {
  const units = compact(
    ids.map((id) => {
      const unit = props.units[id]
      return unit && { unit, cooldowns: cooldowns[id] }
    }),
  )
  return units.length > 0 ? { units } : { text: ids.join(', ') }
}
const unitPart = (id: string) => unitsPart([id])

const veinOwners = computed(() =>
  getVeinOwners(props.steps.flatMap(({ events }) => events)),
)
const veinPart = (event: VeinEvent): Part => {
  const owner = veinOwners.value.get(event) ?? event.by
  return {
    vein: {
      name: event.vein,
      team: props.units[owner]?.team ?? TEAM_PLAYER,
      label: `【${t('battleSimulator.vein', { name: event.vein })}】`,
    },
  }
}

function describeTitle(title: NonNullable<EventSection['title']>): Line {
  const parts: Line['parts'] =
    title.type === 'action' ? { n: { text: title.n } } : {}
  const key =
    title.type === 'duo' && props.units[title.unit]?.isHarmonized
      ? 'harmonized'
      : title.type
  return { key: `titles.${key}`, parts, level: 'title' }
}

function describe({ events, units, cooldowns }: EventGroup): Line {
  const [event] = events
  const say = (
    key: string,
    more: Record<string, Part | string | number> = {},
  ) => {
    const by = 'by' in event ? unitPart(event.by) : undefined
    const name = 'unit' in event ? unitsPart(units, cooldowns) : undefined
    const skill =
      'skillId' in event && event.skillId
        ? {
            id: event.skillId,
            isHarmonized: (by ?? name)?.units?.[0]?.unit.isHarmonized,
          }
        : undefined
    const parts: Record<string, Part> = {
      ...(by && { by }),
      ...(name && { name }),
      ...(by && skill && { skill: { skill } }),
    }
    for (const [key, value] of Object.entries(more))
      parts[key] = typeof value === 'object' ? value : { text: value }
    return {
      key,
      parts,
      // otherwise in the text, next to its owner
      skill: by ? undefined : skill,
    }
  }

  switch (event.type) {
    case 'phase_started':
      return {
        ...say(`phase.${event.phase}`, { turn: event.turn }),
        level: 'phase',
      }
    case 'after_start_of_turn':
      return { ...say('titles.afterStart'), level: 'title' }
    case 'reinforcement':
      return say('reinforcement', { at: spaceText(event.at) })
    case 'moved':
      return say('moved', {
        from: spaceText(event.from),
        to: spaceText(event.to),
      })
    case 'savior':
      return say('savior', { ally: unitPart(event.protects) })
    case 'combat': {
      const { attacker, defender } = event.forecast
      return say('combat', {
        attacker: unitPart(attacker.id),
        foe: unitPart(defender.id),
        attackerHp: `${attacker.hpBefore} → ${attacker.hpAfter}`,
        foeHp: `${defender.hpBefore} → ${defender.hpAfter}`,
      })
    }
    case 'status':
    case 'stats_changed':
    case 'cooldown_changed':
      return say('gives', { effects: { effects: events.filter(isGift) } })
    case 'hp_changed':
      return say(event.to < event.from ? 'damaged' : 'healed', {
        from: event.from,
        to: event.to,
      })
    case 'cleansed':
      return say('cleansed')
    case 'transformed':
      return say(event.transformed ? 'transformed' : 'reverted')
    case 'canto':
      return say('canto')
    case 'cadenza':
      return say('cadenza')
    case 'assist':
      return say('assist', { target: unitPart(event.target) })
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
      return say('attackCancelled', { target: unitPart(event.target) })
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
      return {
        ...say(`baseHit.${result}`, { at: spaceText(event.at), n: event.hp }),
        count: event.hp,
      }
    }
    case 'broken':
      return say('broken', { at: spaceText(event.at) })
    case 'vein':
      return {
        ...say('vein', { vein: veinPart(event), n: event.at.length }),
        count: event.at.length,
      }
    case 'vein_broken':
      return say('veinBroken', {
        vein: veinPart(event),
        at: spaceText(event.at),
      })
    case 'defeated':
      return say('defeated')
  }
}

const { visibleLines, toggle } = useFoldableTitles(lines)

// the last lines stay visible, unless the user scrolls up to read older ones
const log = useTemplateRef<ComponentPublicInstance>('log')
let isAtBottom = true
function onScroll() {
  const { scrollTop, clientHeight, scrollHeight } = log.value!.$el
  isAtBottom = scrollTop + clientHeight >= scrollHeight - BOTTOM_MARGIN
}
function scrollToBottom() {
  const container: HTMLElement | undefined = log.value?.$el
  if (container && isAtBottom) container.scrollTop = container.scrollHeight
}
onMounted(scrollToBottom)
watch(lines, scrollToBottom, { flush: 'post' })
</script>

<style lang="scss" scoped>
.log {
  // about the height of a map
  max-height: min(600px, 70vh);
}
.vein {
  width: 24px;
  height: 24px;
}
.line {
  line-height: 32px;

  // the icons are in the middle of the text
  > * {
    vertical-align: middle;
  }
}
</style>
