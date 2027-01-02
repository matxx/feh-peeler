<!-- what a Divine Vein does, as written in the game -->
<template>
  <SkillDescriptionText
    v-if="help"
    :text="help"
  />
</template>

<script setup lang="ts">
import { getVeinHelp } from '~/utils/functions/veinHelp'

const storeDataConstants = useStoreDataConstants()

const props = defineProps<{ name: string }>()

const help = computed(() =>
  getVeinHelp(storeDataConstants.constants?.keywords ?? [], props.name),
)
</script>
