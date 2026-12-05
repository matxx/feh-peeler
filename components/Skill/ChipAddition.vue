<template>
  <v-chip
    v-if="label"
    v-tooltip="{ disabled: !mobile, text: label }"
    :aria-label="label"
    :tabindex="mobile ? 0 : undefined"
    label
    :size="size"
    class="ml-2"
  >
    {{ mobile ? 'R' : label }}
  </v-chip>
</template>

<script setup lang="ts">
import type { ISkill } from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'

const props = withDefaults(
  defineProps<{
    unit: IUnit
    skill: ISkill
    size?: string
  }>(),
  { size: 'small' },
)

const { mobile } = useDisplay()
const { additionLabel } = useSkillAddition()

const label = computed(() => additionLabel(props.unit, props.skill))
</script>
