<!-- cooldown of a Special, with the digits of the game: 0 is the icon of the Specials -->
<template>
  <AppSpriteSheet
    sheet="Status"
    frame="Icon_Crit.png"
    :grid="[10, 1]"
    :cell="[value, 0]"
    :size="size"
    role="img"
    :aria-label="value ? String(value) : t('battleSimulator.cooldown')"
  />
</template>

<script setup lang="ts">
const { t } = useI18n()

withDefaults(defineProps<{ value?: number; size?: number }>(), {
  value: 0,
  size: 24,
})
</script>
