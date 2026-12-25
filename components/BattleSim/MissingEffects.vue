<template>
  <v-menu
    v-if="missing.length > 0"
    :close-on-content-click="false"
    max-width="500"
    max-height="400"
  >
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="menuProps"
        size="x-small"
        variant="tonal"
        color="warning"
        prepend-icon="mdi-alert"
      >
        {{ t('battleSimulator.missingEffects', { n: missing.length }) }}
      </v-btn>
    </template>
    <v-card>
      <v-card-text>
        <p class="mb-2">{{ t('battleSimulator.missingEffectsHelp') }}</p>
        <ul class="pl-4">
          <li
            v-for="(effect, index) in missing"
            :key="index"
            class="text-caption"
          >
            <b>{{ effect.skill }}</b>
            : {{ effect.text }}
          </li>
        </ul>
      </v-card-text>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import type { Database } from 'feh-battle-simulator'

const { t } = useI18n()
const props = defineProps<{ database: Database; skillIds: string[] }>()

const missing = computed(() =>
  props.skillIds.flatMap((id) => props.database.skill(id).ignored),
)
</script>
