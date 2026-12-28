<template>
  <v-progress-linear
    v-if="storeDataMaps.isLoading"
    indeterminate
    class="my-4"
    :aria-label="t('battleSimulator.gameMaps.load')"
  />
  <v-btn
    v-else-if="!storeDataMaps.data"
    block
    variant="tonal"
    prepend-icon="mdi-map-search"
    @click="storeDataMaps.load()"
  >
    {{ t('battleSimulator.gameMaps.load') }}
  </v-btn>
  <div
    v-else
    class="d-flex flex-column ga-3"
  >
    <v-select
      v-if="groups.length > 1"
      :model-value="group"
      :items="itemsForGroups"
      :label="t('battleSimulator.gameMaps.group')"
      density="compact"
      hide-details
      @update:model-value="chooseGroup"
    />
    <v-select
      v-if="books.length > 1"
      :model-value="book"
      :items="itemsForBooks"
      :label="t('battleSimulator.gameMaps.book')"
      density="compact"
      hide-details
      @update:model-value="chooseBook"
    />
    <v-autocomplete
      v-if="chapters.length > 1"
      :key="`chapter-${group}-${book}`"
      :model-value="chapter"
      :items="chapters"
      :label="t('battleSimulator.gameMaps.chapter')"
      autocomplete="off"
      density="compact"
      hide-details
      @update:model-value="chooseChapter"
    />
    <v-autocomplete
      v-if="stages.length > 0"
      :key="`stage-${group}-${book}-${chapter}`"
      :model-value="stage"
      :items="itemsForStages"
      :label="t('battleSimulator.gameMaps.map')"
      autocomplete="off"
      density="compact"
      hide-details
      @update:model-value="chooseStage"
    >
      <template #item="{ props: itemProps, item }">
        <v-list-item
          v-bind="itemProps"
          :subtitle="item.raw.feature"
        />
      </template>
    </v-autocomplete>
    <v-select
      v-if="difficulties.length > 1"
      :model-value="mapId"
      :items="difficulties"
      :label="t('battleSimulator.gameMaps.difficulty')"
      density="compact"
      hide-details
      @update:model-value="chooseMap"
    />
  </div>
</template>

<script setup lang="ts">
import uniq from 'lodash-es/uniq'

import {
  GAME_MAP_GROUPS,
  type BattleMode,
  type GameMapGroup,
} from '~/utils/types/battle-simulator'

const { t } = useI18n()
const storeDataMaps = useStoreDataMaps()

const emit = defineEmits<{ choose: [id: string, name: string] }>()
const props = defineProps<{ mode: BattleMode }>()

const group = ref<GameMapGroup>()
const book = ref<number>()
const chapter = ref<string>()
// the id of its first map
const stage = ref<string>()
const mapId = ref<string>()

const groups = computed(() => GAME_MAP_GROUPS[props.mode])
const itemsForGroups = computed(() =>
  groups.value.map((value) => ({
    value,
    title: t(`battleSimulator.gameMaps.groups.${value}`),
  })),
)

const inGroup = computed(
  () => storeDataMaps.data?.stages.filter((s) => s.group === group.value) ?? [],
)
// 0 for the maps which are in no book
const books = computed(() => uniq(inGroup.value.map((s) => s.book ?? 0)))
const itemsForBooks = computed(() =>
  books.value.map((n) => ({
    value: n,
    title: t('battleSimulator.gameMaps.bookNumber', { n }),
  })),
)
const inBook = computed(() =>
  books.value.length > 1
    ? inGroup.value.filter((s) => s.book === book.value)
    : inGroup.value,
)
const chapters = computed(() =>
  uniq(inBook.value.flatMap((s) => s.chapter ?? [])),
)
const stages = computed(() =>
  chapters.value.length > 1
    ? inBook.value.filter((s) => s.chapter === chapter.value)
    : inBook.value,
)
const itemsForStages = computed(() =>
  stages.value.map(({ name, feature, maps }) => ({
    value: maps[0]!.id,
    title: name,
    feature,
  })),
)
const maps = computed(
  () => stages.value.find((s) => s.maps[0]!.id === stage.value)?.maps ?? [],
)
const difficulties = computed(() =>
  maps.value.map(({ id, difficulty }, index) => ({
    value: id,
    title: difficulty ?? `${index + 1}`,
  })),
)

function chooseGroup(value?: GameMapGroup) {
  group.value = value
  chooseBook()
}
function chooseBook(value?: number) {
  book.value = value
  chooseChapter()
}
function chooseChapter(value?: string | null) {
  chapter.value = value ?? undefined
  stage.value = undefined
  mapId.value = undefined
  // a xenologue has only one map
  if (value && stages.value.length === 1)
    chooseStage(stages.value[0]!.maps[0]!.id)
}
// the hardest one first
function chooseStage(value?: string | null) {
  stage.value = value ?? undefined
  chooseMap(maps.value.at(-1)?.id)
}
function chooseMap(value?: string) {
  mapId.value = value
  const chosen = stages.value.find((s) => s.maps[0]!.id === stage.value)
  if (!value || !chosen) return

  const { difficulty } = chosen.maps.find(({ id }) => id === value)!
  const places = [chosen.chapter, chosen.name]
  // "Xenologue 1: Detached Princess" is both
  const name = uniq(places.filter(Boolean)).join(' - ')
  emit(
    'choose',
    value,
    chosen.maps.length > 1 && difficulty ? `${name} (${difficulty})` : name,
  )
}

watch(groups, (list) => chooseGroup(list.length === 1 ? list[0] : undefined), {
  immediate: true,
})
</script>
