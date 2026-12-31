<!-- icon of the Specials with the change of a cooldown over it -->
<template>
  <span
    class="d-inline-flex position-relative"
    role="img"
    :aria-label="`${t('battleSimulator.cooldown')} ${text}`"
  >
    <BattleSimSpecialIcon :size="size" />
    <span class="change position-absolute d-flex">
      <AppSpriteSheet
        v-for="(char, i) in text"
        :key="i"
        sheet="Font"
        frame="Font_Status.png"
        :grid="[COLUMNS, ROWS]"
        :cell="[CHARS.indexOf(char), row]"
        :height="size * 0.5"
        class="char"
      />
    </span>
  </span>
</template>

<script setup lang="ts">
import type { Team } from 'feh-battle-simulator'

import { TEAM_PLAYER } from '~/utils/types/battle-simulator'

const { t } = useI18n()

// the characters of the font, and its colors: yellow, white, blue, red, green
const CHARS = '0123456789×+-'
const ROWS = 5
const ROW_BLUE = 2
const ROW_RED = 3
// 34px each in the 656px of the frame: its last characters are narrower
const COLUMNS = 656 / 34

const props = withDefaults(
  defineProps<{ change: number; team?: Team; size?: number }>(),
  { team: TEAM_PLAYER, size: 28 },
)

const text = computed(() =>
  props.change > 0 ? `+${props.change}` : `${props.change}`,
)
const row = computed(() => (props.team === TEAM_PLAYER ? ROW_BLUE : ROW_RED))
</script>

<style lang="scss" scoped>
.change {
  right: -20%;
  bottom: -14%;
}
// the characters of the font have wide margins
.char + .char {
  margin-left: -14%;
}
</style>
