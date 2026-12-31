<!-- icon of a status, or its text while it has none -->
<template>
  <BattleSimTextOnHover
    :text="statusTitle(text)"
    data-test="status"
  >
    <AppSpriteSheet
      v-if="status"
      sheet="Status"
      frame="Icon_Enhance.png"
      :grid="[COLUMNS, ROWS]"
      :cell="[status.icon % COLUMNS, Math.floor(status.icon / COLUMNS)]"
      :size="size"
    />
    <v-chip
      v-else
      size="small"
      class="h-auto text-wrap"
    >
      {{ text }}
    </v-chip>
    <template #more>
      <span
        v-if="status && status.help !== text"
        class="text-body-2"
      >
        {{ status.help }}
      </span>
    </template>
  </BattleSimTextOnHover>
</template>

<script setup lang="ts">
import { statusTitle } from '~/utils/functions/statusTitle'

const COLUMNS = 36
const ROWS = 4

const storeDataStatuses = useStoreDataStatuses()

const props = withDefaults(defineProps<{ name: string; size?: number }>(), {
  size: 32,
})

const status = computed(() => storeDataStatuses.statuses[props.name])
// as written in the skill
const text = computed(() => status.value?.text ?? props.name)
</script>
