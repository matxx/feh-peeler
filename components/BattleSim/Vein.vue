<!-- Divine Vein on a space -->
<template>
  <img
    v-if="image"
    :src="image"
    :alt="label"
  />
  <v-icon
    v-else
    :aria-label="label"
    :class="TEAM_TEXT_COLORS[team]"
  >
    mdi-hexagon-multiple
  </v-icon>
</template>

<script setup lang="ts">
import type { Team } from 'feh-battle-simulator'

import { TEAM_TEXT_COLORS, VEIN_NUMBERS } from '~/utils/data/battle-simulator'
import { TEAM_PLAYER } from '~/utils/types/battle-simulator'

const IMAGES = import.meta.glob<string>('~/assets/icons/veins/*.png', {
  eager: true,
  import: 'default',
})

const props = defineProps<{ name: string; team: Team; label: string }>()

// undefined for a vein newer than this page
const image = computed(() => {
  const number = VEIN_NUMBERS[props.name]
  const color = props.team === TEAM_PLAYER ? 'Blue' : 'Red'
  const file = `/Icon_VeinField0${number}_${color}.png`
  return Object.entries(IMAGES).find(([path]) => path.endsWith(file))?.[1]
})
</script>
