<!-- button of the game, without a text -->
<template>
  <button
    v-tooltip:top="label"
    type="button"
    :aria-label="label"
  >
    <AppSpriteSheet
      :sheet="sheet"
      :frame="frame"
      :height="40"
    />
  </button>
</template>

<script setup lang="ts">
import type { SpriteSheetName } from '~/utils/types/spriteSheets'

defineProps<{ sheet: SpriteSheetName; frame: string; label: string }>()
</script>
