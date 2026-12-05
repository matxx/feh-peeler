<template>
  <v-chip
    v-if="label"
    v-tooltip="{ disabled: !mobile, text: label }"
    label
    size="small"
    class="ml-2"
  >
    {{ mobile ? 'R' : label }}
  </v-chip>
</template>

<script setup lang="ts">
import type { ISkill } from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'

const props = defineProps<{
  unit: IUnit
  skill: ISkill
}>()

const { mobile } = useDisplay()
const { additionLabel } = useSkillAddition()

const label = computed(() => additionLabel(props.unit, props.skill))
</script>
