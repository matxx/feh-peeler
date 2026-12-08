<template>
  <v-timeline
    v-if="entries.length > 0"
    side="end"
    align="start"
    density="compact"
    truncate-line="both"
    class="pa-4"
  >
    <template
      v-for="entry in entries"
      :key="entry.key"
    >
      <v-timeline-item
        v-if="entry.type === ENTRY_YEAR"
        hide-dot
      >
        <div class="text-h6 font-weight-bold">
          {{ entry.year }}
        </div>
      </v-timeline-item>

      <v-timeline-item
        v-else-if="entry.type === ENTRY_TODAY"
        dot-color="error"
        size="x-small"
      >
        <div class="text-caption text-error font-weight-bold text-uppercase">
          {{ t('units.show.banners.today') }}
        </div>
      </v-timeline-item>

      <v-timeline-item
        v-else
        :dot-color="STATUS_COLORS[entry.status]"
        :icon="entry.status === BANNER_STATUS_ONGOING ? 'mdi-star' : undefined"
        :size="entry.status === BANNER_STATUS_ONGOING ? 'small' : 'x-small'"
        fill-dot
      >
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
            >{{ entry.occurrence.banner.name }}</a
          >
          <span v-else>
            {{ entry.occurrence.banner.name }}
          </span>
        </div>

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
          {{ formatDate(entry.start) }} – {{ formatDate(entry.end) }}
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
            {{ t(`units.show.banners.status.${entry.status}`) }}
          </v-chip>
          <span v-if="entry.relative">
            {{ entry.relative }}
          </span>
        </div>
      </v-timeline-item>
    </template>
  </v-timeline>

  <p v-else>
    {{ t('units.show.banners.noBannersAssociated') }}
  </p>
</template>

<script setup lang="ts">
import orderBy from 'lodash-es/orderBy'
import { DateTime } from 'luxon'

import {
  BANNER_STATUS_ONGOING,
  BANNER_STATUS_PAST,
  BANNER_STATUS_UPCOMING,
  type BannerStatus,
  type IBannerOccurrence,
} from '~/utils/types/banners'
import type { IUnit } from '~/utils/types/units'

const ENTRY_YEAR = 'year' as const
const ENTRY_TODAY = 'today' as const
const ENTRY_BANNER = 'banner' as const

type Entry =
  | { type: typeof ENTRY_YEAR; key: string; year: number }
  | { type: typeof ENTRY_TODAY; key: string }
  | {
      type: typeof ENTRY_BANNER
      key: string
      occurrence: IBannerOccurrence
      start: DateTime
      end: DateTime
      status: BannerStatus
      dates: string
      relative: string
    }

const STATUS_COLORS: Record<BannerStatus, string> = {
  [BANNER_STATUS_PAST]: 'grey',
  [BANNER_STATUS_ONGOING]: 'success',
  [BANNER_STATUS_UPCOMING]: 'primary',
}

const props = defineProps<{
  unit: IUnit
}>()

const { t, locale } = useI18n()
const currentTime = useNow({
  scheduler: (callback) => useIntervalFn(callback, 60_000),
})
const { l: lFandom } = useFandom()
const storeDataBanners = useStoreDataBanners()

const occurrences = computed(
  () => storeDataBanners.bannerOccurrencesByUnitId[props.unit.id] || [],
)
const occurrencesSorted = computed(() =>
  orderBy(occurrences.value, 'start_time'),
)

const entries = computed<Entry[]>(() => {
  const now = DateTime.fromJSDate(currentTime.value, { zone: 'utc' })
  const result: Entry[] = []
  let currentYear: number | undefined
  let todayInserted = false

  function pushYear(year: number) {
    if (year === currentYear) return
    currentYear = year
    result.push({ type: ENTRY_YEAR, key: `year-${year}`, year })
  }

  function pushToday() {
    pushYear(now.year)
    result.push({ type: ENTRY_TODAY, key: ENTRY_TODAY })
    todayInserted = true
  }

  occurrencesSorted.value.forEach((occurrence, index) => {
    const start = DateTime.fromSQL(occurrence.start_time, { zone: 'utc' })
    const end = DateTime.fromSQL(occurrence.end_time, { zone: 'utc' })
    const status: BannerStatus =
      end < now
        ? BANNER_STATUS_PAST
        : start > now
          ? BANNER_STATUS_UPCOMING
          : BANNER_STATUS_ONGOING

    if (!todayInserted && status === BANNER_STATUS_UPCOMING) pushToday()

    pushYear(start.year)

    result.push({
      type: ENTRY_BANNER,
      key: `banner-${index}`,
      occurrence,
      start,
      end,
      status,
      dates: [
        start.toFormat('yyyy-LL-dd'),
        t(
          'units.show.banners.duration',
          Math.round(end.diff(start, 'days').days),
        ),
      ].join(' · '),
      relative: relativeLabel(status, start, end, now),
    })
  })

  if (!todayInserted && result.length > 0) pushToday()

  return result
})

function relativeLabel(
  status: BannerStatus,
  start: DateTime,
  end: DateTime,
  now: DateTime,
) {
  const options = { locale: locale.value, base: now }
  switch (status) {
    case BANNER_STATUS_PAST:
      if (end < now.minus({ years: 1 })) return ''
      return end.toRelative(options) ?? ''
    case BANNER_STATUS_ONGOING:
      return t('units.show.banners.endsIn', {
        relative: end.toRelative(options),
      })
    case BANNER_STATUS_UPCOMING:
      return start.toRelative(options) ?? ''
  }
}

function formatDate(dateTime: DateTime) {
  return dateTime.setLocale(locale.value).toLocaleString(DateTime.DATE_FULL)
}
</script>
