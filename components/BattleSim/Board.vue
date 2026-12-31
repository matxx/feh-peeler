<template>
  <div
    class="board mx-auto"
    :style="{ '--columns': map.width }"
  >
    <button
      v-for="space in spaces"
      :key="space.key"
      type="button"
      class="space position-relative"
      :class="[
        TERRAIN_COLORS[space.terrain],
        { [`space--${space.mark}`]: space.mark },
      ]"
      :aria-label="space.label"
      :aria-pressed="space.isSelected"
      @click="$emit('click:space', space.at)"
    >
      <span
        v-if="space.item"
        v-tooltip="space.item.name"
        class="space__item position-absolute d-flex align-center justify-center"
        :class="TEAM_TEXT_COLORS[space.item.team]"
      >
        <v-icon>{{ space.item.icon }}</v-icon>
        <span
          v-if="space.item.text"
          class="text-caption font-weight-bold"
        >
          {{ space.item.text }}
        </span>
      </span>
      <v-icon
        v-else-if="TERRAIN_ICONS[space.terrain]"
        class="space__terrain position-absolute ma-auto"
        size="small"
      >
        {{ TERRAIN_ICONS[space.terrain] }}
      </v-icon>
      <span
        v-if="space.vein"
        v-tooltip="t('battleSimulator.vein', { name: space.vein.vein })"
        class="space__vein position-absolute text-caption"
        :class="TEAM_TEXT_COLORS[space.vein.team]"
      >
        <v-icon size="x-small">mdi-hexagon-multiple</v-icon>
      </span>

      <span
        v-if="space.token"
        class="token position-absolute rounded-lg overflow-hidden"
        :class="[
          `token--${space.token.team}`,
          {
            'token--selected': space.isSelected,
            'token--acted': space.token.acted,
          },
        ]"
      >
        <img
          v-if="space.token.image"
          :src="space.token.image"
          alt=""
          class="d-block w-100 h-100"
        />
        <span
          v-else-if="space.token.weapon"
          v-tooltip="space.token.name"
          class="d-flex align-center justify-center w-100 h-100 bg-grey-darken-3"
        >
          <AppIconWeaponType
            :weapon-type="space.token.weapon"
            :size="32"
          />
        </span>
        <BattleSimCooldown
          v-if="space.token.cooldown !== undefined"
          :value="space.token.cooldown"
          :size="18"
          is-on-map
          class="token__cooldown position-absolute"
        />
        <span
          v-if="space.token.hp !== undefined"
          class="token__hp position-absolute bg-black"
        >
          <span
            class="d-block h-100"
            :class="
              space.token.team === TEAM_PLAYER ? 'bg-blue' : 'bg-red-accent-3'
            "
            :style="{ width: `${space.token.hpPercent}%` }"
          />
        </span>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { BattleMap, Position, Team, VeinSpace } from 'feh-battle-simulator'

import type { WeaponType } from '~/utils/types/weapons'
import { TEAM_PLAYER } from '~/utils/types/battle-simulator'
import {
  TEAM_TEXT_COLORS,
  TERRAIN_COLORS,
  TERRAIN_ICONS,
} from '~/utils/data/battle-simulator'
import { isSamePosition } from '~/utils/functions/battle-simulator'

export interface IToken {
  id: string
  name: string
  team: Team
  image?: string
  // shown without an image
  weapon?: WeaponType
  position: Position
  acted?: boolean
  hp?: number
  hpPercent?: number
  cooldown?: number
}
// a structure, a trap, a fortress or a camp
export interface IBoardItem {
  at: Position
  name: string
  team: Team
  icon: string
  text?: string
}
export type Mark = 'move' | 'target' | 'help' | 'danger'

const { t } = useI18n()

defineEmits<{ 'click:space': [at: Position] }>()
const props = withDefaults(
  defineProps<{
    map: BattleMap
    tokens: IToken[]
    selectedId?: string
    veins?: VeinSpace[]
    items?: IBoardItem[]
    marks?: { at: Position; mark: Mark }[]
  }>(),
  {
    selectedId: undefined,
    veins: () => [],
    items: () => [],
    marks: () => [],
  },
)

// the row 0 is at the bottom
const spaces = computed(() =>
  props.map.terrain
    .flatMap((row, y) =>
      row.map((terrain, x) => {
        const at = { x, y }
        const token = props.tokens.find((u) => isSamePosition(u.position, at))
        const item = props.items.find((i) => isSamePosition(i.at, at))
        const name = item?.name ?? t(`battleSimulator.terrains.${terrain}`)
        return {
          key: `${x},${y}`,
          at,
          terrain,
          token,
          item,
          isSelected: !!token && token.id === props.selectedId,
          vein: props.veins.find((v) => isSamePosition(v.at, at)),
          mark: props.marks.find((m) => isSamePosition(m.at, at))?.mark,
          label: `(${x + 1}, ${y + 1}) ${name}${token ? ` - ${token.name}` : ''}`,
        }
      }),
    )
    .sort((a, b) => b.at.y - a.at.y || a.at.x - b.at.x),
)
</script>

<style lang="scss" scoped>
.board {
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  gap: 1px;
  max-width: calc(var(--columns) * 72px);
}

.space {
  aspect-ratio: 1;

  &:focus-visible {
    outline: 3px solid rgb(var(--v-theme-primary));
    z-index: 1;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
}
.space--move::after {
  background: rgba(33, 150, 243, 0.45);
}
.space--danger::after {
  background: rgba(244, 67, 54, 0.35);
}
.space--target::after {
  box-shadow: inset 0 0 0 4px #f44336;
}
.space--help::after {
  box-shadow: inset 0 0 0 4px #00c853;
}

.space__terrain {
  inset: 0;
  opacity: 0.6;
}
.space__item {
  inset: 0;
}
// between the cooldowns of both teams
.space__vein {
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
}

.token {
  z-index: 1;
  inset: 8%;
  border: 2px solid;
}
.token--player {
  border-color: #2196f3;
}
.token--enemy {
  border-color: #f44336;
}
.token--selected {
  box-shadow: 0 0 0 3px #ffc107;
}
.token--acted img,
.token--acted > .bg-grey-darken-3 {
  filter: grayscale(1) brightness(0.7);
}
.token__cooldown {
  top: 0;
}
.token--player .token__cooldown {
  left: 0;
}
.token--enemy .token__cooldown {
  right: 0;
}
.token__hp {
  left: 0;
  right: 0;
  bottom: 0;
  height: 5px;
}
</style>
