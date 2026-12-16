<template>
  <div
    :class="{
      'text-medium-emphasis': entry.status === BANNER_STATUS_PAST,
    }"
  >
    <a
      v-if="entry.occurrence.banner.fandom_id"
      :href="lFandom(entry.occurrence.banner.fandom_id)"
      target="_blank"
      class="text-primary"
      >{{ entry.occurrence.name }}</a
    >
    <span v-else>
      {{ entry.occurrence.name }}
    </span>
  </div>

  <slot />

  <v-tooltip
    location="top"
    open-on-click
  >
    <template #activator="{ props: tooltipProps }">
      <div
        v-bind="tooltipProps"
        tabindex="0"
        class="text-caption text-medium-emphasis d-inline-flex align-center ga-1 cursor-pointer"
      >
        <v-icon
          icon="mdi-calendar-range"
          size="small"
        />
        <span>
          {{ entry.dates }}
        </span>
      </div>
    </template>
    {{ formatDate(entry.start) }}
    <template v-if="entry.end"> – {{ formatDate(entry.end) }}</template>
  </v-tooltip>

  <div
    v-if="entry.status !== BANNER_STATUS_PAST || entry.relative"
    class="text-caption text-medium-emphasis d-flex align-center ga-1"
  >
    <v-chip
      v-if="entry.status !== BANNER_STATUS_PAST"
      :color="STATUS_COLORS[entry.status]"
      size="x-small"
      label
    >
      {{ t(`bannersTimeline.status.${entry.status}`) }}
    </v-chip>
    <span v-if="entry.relative">
      {{ entry.relative }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { DateTime } from 'luxon'

import {
  BANNER_STATUS_PAST,
  BANNER_STATUS_COLORS as STATUS_COLORS,
  type IBannerTimelineEntry,
} from '~/utils/types/banners'

defineProps<{
  entry: IBannerTimelineEntry
}>()

const { t, locale } = useI18n()
const { l: lFandom } = useFandom()

function formatDate(dateTime: DateTime) {
  return dateTime.setLocale(locale.value).toLocaleString(DateTime.DATE_FULL)
}
</script>
