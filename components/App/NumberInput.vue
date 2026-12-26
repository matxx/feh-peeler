<!-- number input which cannot stay empty: its last value is restored on blur -->
<template>
  <v-number-input
    :model-value="localValue"
    @update:model-value="update"
    @blur="localValue = model"
  />
</template>

<script setup lang="ts">
import isNil from 'lodash-es/isNil'

const model = defineModel<number>({ required: true })

// `null` while the input is empty
const localValue = ref<number | null>(model.value)
watch(model, (value) => {
  localValue.value = value
})

function update(value: number | null) {
  localValue.value = value
  if (!isNil(value)) model.value = value
}
</script>
