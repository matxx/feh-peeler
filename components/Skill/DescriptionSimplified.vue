<template>
  <div>
    <div
      v-for="(line, index) in lines"
      :key="index"
      :class="`ps-${line.depth * 4}`"
    >
      <span class="text-medium-emphasis">•&nbsp;</span>
      <template
        v-for="(token, tokenIndex) in line.tokens"
        :key="tokenIndex"
      >
        <v-icon
          v-if="token.kind === 'icon'"
          :icon="ICONS[token.icon].icon"
          :color="ICONS[token.icon].color"
          :title="ICONS[token.icon].title"
          size="small"
          class="align-text-bottom"
        />
        <SkillKeyword
          v-else-if="token.kind === 'keyword'"
          :name="`【${token.name}】`"
          :keywords="keywords"
        />
        <!-- a button so keyboard users can reach the calculation too -->
        <button
          v-else-if="token.kind === 'calculation'"
          v-tooltip="token.detail"
          type="button"
          class="cursor-help text-yellow-darken-2"
          :aria-label="token.detail"
        >
          *
        </button>
        <span
          v-else
          v-text="token.text"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SimplifiedIcon } from '~/utils/functions/skillSimplified'
import { parseSimplified } from '~/utils/functions/skillSimplified'

// the unit in blue, its allies in yellow, its foes in red
const ICONS: Record<
  SimplifiedIcon,
  { icon: string; color: string; title: string }
> = {
  unit: { icon: 'mdi-account', color: 'blue', title: 'unit' },
  ally: { icon: 'mdi-account', color: 'yellow-darken-2', title: 'ally' },
  allies: {
    icon: 'mdi-account-multiple',
    color: 'yellow-darken-2',
    title: 'allies',
  },
  foe: { icon: 'mdi-account', color: 'red', title: 'foe' },
  foes: { icon: 'mdi-account-multiple', color: 'red', title: 'foes' },
  target: { icon: 'mdi-target', color: 'red', title: 'target' },
  initiates: { icon: 'mdi-sword', color: 'blue', title: 'initiates combat' },
  style: { icon: 'mdi-star-four-points', color: 'blue', title: 'Style' },
}

// text : the "simplified" description exported by feh-extractor
// keywords : keyword name (ex: "【Some Keyword】") => its description
const props = defineProps<{
  text: string
  keywords?: Record<string, string>
}>()

const lines = computed(() => parseSimplified(props.text))
</script>
