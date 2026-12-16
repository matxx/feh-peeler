<template>
  <template v-if="entries.length > 0">
    <v-timeline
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
            {{ t('bannersTimeline.today') }}
          </div>
        </v-timeline-item>

        <v-timeline-item
          v-else
          :dot-color="STATUS_COLORS[entry.status]"
          :icon="
            !$slots.dot && entry.status === BANNER_STATUS_ONGOING
              ? 'mdi-star'
              : undefined
          "
          :size="dotSize(entry.status)"
          fill-dot
        >
          <template
            v-if="$slots.dot"
            #icon
          >
            <slot
              name="dot"
              :occurrence="entry.occurrence"
            />
          </template>

          <BannerTimelineItemBody :entry="entry">
            <slot
              name="details"
              :occurrence="entry.occurrence"
            />
          </BannerTimelineItemBody>
        </v-timeline-item>
      </template>
    </v-timeline>

    <v-btn
      v-if="hiddenCount > 0"
      variant="tonal"
      size="small"
      prepend-icon="mdi-chevron-down"
      class="ms-4 mb-4"
      @click="pastLimit += PAST_LIMIT_STEP"
    >
      {{ t('bannersTimeline.showOlder', { n: hiddenCount }) }}
    </v-btn>
  </template>

  <p v-else>
    {{ t('bannersTimeline.noBannersAssociated') }}
  </p>
</template>

<script setup lang="ts">
import orderBy from 'lodash-es/orderBy'
import { DateTime } from 'luxon'

import {
  BANNER_STATUS_ONGOING,
  BANNER_STATUS_PAST,
  BANNER_STATUS_UPCOMING,
  BANNER_STATUS_COLORS as STATUS_COLORS,
  type BannerStatus,
  type IBannerOccurrence,
  type IBannerTimelineEntry,
} from '~/utils/types/banners'

// a skill can be on hundreds of banners :
// only the most recent past ones are rendered until asked for more
const PAST_LIMIT_STEP = 50
const AVATAR_DOT_SIZE = 38

const ENTRY_YEAR = 'year' as const
const ENTRY_TODAY = 'today' as const
const ENTRY_BANNER = 'banner' as const

type Entry =
  | { type: typeof ENTRY_YEAR; key: string; year: number }
  | { type: typeof ENTRY_TODAY; key: string }
  | ({ type: typeof ENTRY_BANNER } & IBannerTimelineEntry)

const props = defineProps<{
  occurrences: IBannerOccurrence[]
}>()

const slots = defineSlots<{
  dot?(props: { occurrence: IBannerOccurrence }): unknown
  details?(props: { occurrence: IBannerOccurrence }): unknown
}>()

const { t, locale } = useI18n()
const currentTime = useNow({
  scheduler: (callback) => useIntervalFn(callback, 60_000),
})

const pastLimit = ref(PAST_LIMIT_STEP)
watch(
  () => props.occurrences,
  () => (pastLimit.value = PAST_LIMIT_STEP),
)

const bannerEntries = computed<IBannerTimelineEntry[]>(() => {
  const now = DateTime.fromJSDate(currentTime.value, { zone: 'utc' })

  return orderBy(
    props.occurrences,
    ['start_time', 'end_time', 'banner.nameForSorting'],
    ['desc', 'desc', 'asc'],
  ).map((occurrence) => {
    const start = DateTime.fromSQL(occurrence.start_time, { zone: 'utc' })
    const end = occurrence.end_time
      ? DateTime.fromSQL(occurrence.end_time, { zone: 'utc' })
      : null
    const status: BannerStatus =
      end && end < now
        ? BANNER_STATUS_PAST
        : start > now
          ? BANNER_STATUS_UPCOMING
          : BANNER_STATUS_ONGOING

    return {
      key: `banner-${occurrence.banner.fandom_id}-${occurrence.start_time}`,
      occurrence,
      start,
      end,
      status,
      dates: [
        start.toFormat('yyyy-LL-dd'),
        end &&
          t(
            'bannersTimeline.duration',
            Math.round(end.diff(start, 'days').days),
          ),
      ]
        .filter(Boolean)
        .join(' · '),
      relative: relativeLabel(status, start, end, now),
    }
  })
})

// past banners are not all after ongoing ones (some last 2 years) :
// hide the oldest past ones wherever they are
const pastCount = computed(
  () =>
    bannerEntries.value.filter((entry) => entry.status === BANNER_STATUS_PAST)
      .length,
)
const hiddenCount = computed(() =>
  Math.max(0, pastCount.value - pastLimit.value),
)
const bannerEntriesShown = computed(() => {
  let toShow = pastLimit.value
  return bannerEntries.value.filter(
    (entry) => entry.status !== BANNER_STATUS_PAST || toShow-- > 0,
  )
})

const entries = computed<Entry[]>(() => {
  const result: Entry[] = []
  let currentYear: number | undefined
  let todayInserted = false

  function pushYear(year: number) {
    if (year === currentYear) return
    currentYear = year
    result.push({ type: ENTRY_YEAR, key: `year-${year}`, year })
  }

  function pushToday() {
    pushYear(currentTime.value.getUTCFullYear())
    result.push({ type: ENTRY_TODAY, key: ENTRY_TODAY })
    todayInserted = true
  }

  bannerEntriesShown.value.forEach((entry) => {
    if (!todayInserted && entry.status !== BANNER_STATUS_UPCOMING) pushToday()

    pushYear(entry.start.year)

    result.push({ type: ENTRY_BANNER, ...entry })
  })

  if (!todayInserted && result.length > 0) pushToday()

  return result
})

function dotSize(status: BannerStatus) {
  if (slots.dot) return AVATAR_DOT_SIZE
  return status === BANNER_STATUS_ONGOING ? 'small' : 'x-small'
}

function relativeLabel(
  status: BannerStatus,
  start: DateTime,
  end: DateTime | null,
  now: DateTime,
) {
  const options = { locale: locale.value, base: now }
  switch (status) {
    case BANNER_STATUS_PAST:
      if (!end || end < now.minus({ years: 1 })) return ''
      return t('bannersTimeline.ended', {
        relative: end.toRelative(options),
      })
    case BANNER_STATUS_ONGOING:
      if (!end) return ''
      return t('bannersTimeline.endsIn', {
        relative: end.toRelative(options),
      })
    case BANNER_STATUS_UPCOMING:
      return start.toRelative(options) ?? ''
  }
}
</script>
