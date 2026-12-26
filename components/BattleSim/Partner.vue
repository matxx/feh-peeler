<template>
  <div class="d-flex ga-2">
    <v-select
      :model-value="support ? partnerId : null"
      :items="itemsForPartners"
      :label="t('battleSimulator.partner')"
      clearable
      density="compact"
      hide-details
      @update:model-value="update($event, support?.rank)"
    />
    <v-select
      v-if="support"
      :model-value="support.rank"
      :items="ranks"
      :label="t('battleSimulator.partnerRank')"
      density="compact"
      hide-details
      @update:model-value="update(partnerId, $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { AllySupport, SupportRank } from 'feh-battle-simulator'

const { t } = useI18n()

const emit = defineEmits<{ 'update:support': [support?: AllySupport] }>()
const props = defineProps<{
  fighterId: string
  support?: AllySupport
  // the units of the team it can be the partner of
  itemsForPartners: { value: string; title: string }[]
  ranks: SupportRank[]
}>()

const partnerId = computed(() =>
  props.support?.units.find((id) => id !== props.fighterId),
)

function update(id?: string | null, rank: SupportRank = 'S') {
  emit(
    'update:support',
    id ? { units: [props.fighterId, id], rank } : undefined,
  )
}
</script>
