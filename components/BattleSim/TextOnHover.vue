<!-- something small whose text is shown on hover -->
<template>
  <v-tooltip
    max-width="400"
    location="top"
    content-class="skill-keyword-tooltip"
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
    <b
      class="d-block"
      :class="{ 'text-blue': isKeyword }"
    >
      {{ text }}
    </b>
    <slot name="more" />
  </v-tooltip>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ text: string; isKeyword?: boolean }>()
</script>
