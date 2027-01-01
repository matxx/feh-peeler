<template>
  <AppHostedSprite
    v-if="sprite"
    :sprite="sprite"
    :size="size"
    role="img"
    :aria-label="alt"
  />
  <img
    v-else-if="rarity === 4.5"
    src="~/assets/icons/rarity/4.5stars.png"
    :width="size"
    :height="size"
    :alt="alt"
  />
</template>

<script setup lang="ts">
import { getRarityIcon } from '~/utils/functions/rarityIcon'

const { t } = useI18n()
const props = defineProps<{
  rarity: number
  size: number
}>()

const sprite = computed(() => getRarityIcon(props.rarity))

const alt = computed(() => {
  switch (props.rarity) {
    case 4.5:
      return t('global.assets.icons.alt.rarity.45')
    default:
      return t(`global.assets.icons.alt.rarity.${props.rarity}`)
  }
})
</script>
