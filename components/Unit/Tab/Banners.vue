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
        v-if="entry.type === 'year'"
        hide-dot
      >
        <div class="text-h6 font-weight-bold">
          {{ entry.year }}
        </div>
      </v-timeline-item>

      <v-timeline-item
        v-else-if="entry.type === 'today'"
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
        :icon="entry.status === 'ongoing' ? 'mdi-star' : undefined"
        :size="entry.status === 'ongoing' ? 'small' : 'x-small'"
        fill-dot
      >
        <div :class="{ 'text-medium-emphasis': entry.status === 'past' }">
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
              <v-chip
                v-if="entry.status !== 'past'"
                :color="STATUS_COLORS[entry.status]"
                size="x-small"
                label
              >
                {{ t(`units.show.banners.status.${entry.status}`) }}
              </v-chip>
              <v-icon
                icon="mdi-calendar-range"
                size="small"
              />
              <span>
                {{ entry.dates }}
                <template v-if="entry.relative">
                  <br v-if="mobile" />
                  <template v-else> · </template>
                  {{ entry.relative }}
                </template>
              </span>
            </div>
          </template>
          {{ formatDate(entry.start) }} – {{ formatDate(entry.end) }}
        </v-tooltip>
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

import type { IBannerOccurrence } from '~/utils/types/banners'
import type { IUnit } from '~/utils/types/units'

type Status = 'past' | 'ongoing' | 'upcoming'

type Entry =
  | { type: 'year'; key: string; year: number }
  | { type: 'today'; key: string }
  | {
      type: 'banner'
      key: string
      occurrence: IBannerOccurrence
      start: DateTime
      end: DateTime
      status: Status
      dates: string
      relative: string
    }

const STATUS_COLORS: Record<Status, string> = {
  past: 'grey',
  ongoing: 'success',
  upcoming: 'primary',
}

const props = defineProps<{
  unit: IUnit
}>()

const { t, locale } = useI18n()
const { mobile } = useDisplay()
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
    result.push({ type: 'year', key: `year-${year}`, year })
  }

  function pushToday() {
    pushYear(now.year)
    result.push({ type: 'today', key: 'today' })
    todayInserted = true
  }

  occurrencesSorted.value.forEach((occurrence, index) => {
    const start = DateTime.fromSQL(occurrence.start_time, { zone: 'utc' })
    const end = DateTime.fromSQL(occurrence.end_time, { zone: 'utc' })
    const status: Status =
      end < now ? 'past' : start > now ? 'upcoming' : 'ongoing'

    if (!todayInserted && status === 'upcoming') pushToday()

    pushYear(start.year)

    result.push({
      type: 'banner',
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
  status: Status,
  start: DateTime,
  end: DateTime,
  now: DateTime,
) {
  const options = { locale: locale.value, base: now }
  switch (status) {
    case 'past':
      if (end < now.minus({ years: 1 })) return ''
      return end.toRelative(options) ?? ''
    case 'ongoing':
      return t('units.show.banners.endsIn', {
        relative: end.toRelative(options),
      })
    case 'upcoming':
      return start.toRelative(options) ?? ''
  }
}

function formatDate(dateTime: DateTime) {
  return dateTime.setLocale(locale.value).toLocaleString(DateTime.DATE_FULL)
}
</script>
