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
        :color="wrong.length > 0 ? 'warning' : undefined"
        :prepend-icon="wrong.length > 0 ? 'mdi-alert' : 'mdi-information'"
      >
        {{
          wrong.length > 0
            ? t('battleSimulator.missingEffects.combat', { n: wrong.length })
            : t(
                'battleSimulator.missingEffects.others',
                { n: others.length },
                others.length,
              )
        }}
      </v-btn>
    </template>
    <v-card>
      <v-card-text>
        <template
          v-for="{ help, effects } in groups"
          :key="help"
        >
          <p class="mb-2">{{ help }}</p>
          <ul class="pl-4 mb-2">
            <li
              v-for="(effect, index) in effects"
              :key="index"
              class="text-caption"
            >
              <b>{{ effect.skill }}</b>
              : {{ effect.text }}
            </li>
          </ul>
        </template>
      </v-card-text>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import partition from 'lodash-es/partition'
import type { Database } from 'feh-battle-simulator'

import { isWrongInCombat } from '~/utils/functions/battle-simulator'

const { t } = useI18n()
const props = defineProps<{ database: Database; skillIds: string[] }>()

const missing = computed(() =>
  props.skillIds.flatMap((id) => props.database.skill(id).ignored),
)
const byKind = computed(() => partition(missing.value, isWrongInCombat))
const wrong = computed(() => byKind.value[0])
const others = computed(() => byKind.value[1])
const groups = computed(() =>
  [
    {
      help: t('battleSimulator.missingEffects.combatHelp'),
      effects: wrong.value,
    },
    {
      help: t('battleSimulator.missingEffects.othersHelp'),
      effects: others.value,
    },
  ].filter(({ effects }) => effects.length > 0),
)
</script>
