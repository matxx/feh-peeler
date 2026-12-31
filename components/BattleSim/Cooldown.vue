<!-- cooldown of a Special, with the digits of the game: 0 is the icon of the Specials -->
<template>
  <SkillImgCategory
    v-if="value === 0 && !isOnMap"
    :category="SKILL_SPECIAL"
    :size="size"
    role="img"
    :aria-label="label"
  />
  <AppSpriteSheet
    v-else
    sheet="Status"
    frame="Icon_Crit.png"
    :grid="[10, 1]"
    :cell="[value, 0]"
    :size="size"
    role="img"
    :aria-label="label"
  />
</template>

<script setup lang="ts">
import { SKILL_SPECIAL } from '~/utils/types/skills'

const { t } = useI18n()

const props = withDefaults(
  defineProps<{ value?: number; size?: number; isOnMap?: boolean }>(),
  { value: 0, size: 24 },
)

const label = computed(() =>
  props.value ? String(props.value) : t('battleSimulator.cooldown'),
)
</script>
