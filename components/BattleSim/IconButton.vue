<!-- only an icon, with its text in a tooltip -->
<template>
  <!-- a disabled button has no tooltip -->
  <span v-tooltip:top="label">
    <v-btn
      height="40"
      min-width="40"
      class="px-0"
      :aria-label="label"
      v-bind="$attrs"
    >
      <v-icon size="large">{{ icon }}</v-icon>
    </v-btn>
  </span>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ icon: string; label: string }>()
</script>
