<!-- turns left of a Divine Vein -->
<template>
  <span
    class="turns"
    :style="{ backgroundImage: `url(${numbers})`, backgroundPosition }"
  />
</template>

<script setup lang="ts">
import type { Team } from 'feh-battle-simulator'

import numbers from '~/assets/icons/veins/IconNum_VeinField.png'
import { TEAM_PLAYER } from '~/utils/types/battle-simulator'

// the image has the numbers 0 to 9, in blue then in red
const LAST_NUMBER = 9

const props = defineProps<{ turns: number; team: Team }>()

const backgroundPosition = computed(() => {
  const number = Math.min(props.turns, LAST_NUMBER)
  return `${(number / LAST_NUMBER) * 100}% ${props.team === TEAM_PLAYER ? 0 : 100}%`
})
</script>

<style lang="scss" scoped>
.turns {
  aspect-ratio: 1;
  background-size: 1000% 200%;
}
</style>
