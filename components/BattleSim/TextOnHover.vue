<!-- something small whose text is shown on hover -->
<template>
  <v-tooltip
    max-width="350"
    location="top"
  >
    <template #activator="{ props: tooltipProps }">
      <button
        v-bind="{ ...$attrs, ...tooltipProps }"
        type="button"
        class="d-inline-flex"
        :aria-label="text"
      >
        <slot />
      </button>
    </template>
    <b class="d-block">{{ text }}</b>
    <slot name="more" />
  </v-tooltip>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ text: string }>()
</script>
