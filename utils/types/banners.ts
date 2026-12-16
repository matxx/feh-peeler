import type { DateTime } from 'luxon'

import type { UnitId } from '~/utils/types/units'
import type { FandomId } from '~/utils/types/fandom'

export interface IBannerReoccurrence {
  start_time: string
  end_time: string
}

export interface IBannerData {
  name: string
  fandom_id: FandomId
  start_time: string
  end_time: string
  unit_ids: UnitId[]
  reruns?: IBannerReoccurrence[]
}
export interface IBanner extends IBannerData {
  nameForSorting: string
}

export interface IBannerOccurrence {
  banner: IBanner
  start_time: string
  end_time: string
}

export const BANNER_STATUS_PAST = 'past' as const
export const BANNER_STATUS_ONGOING = 'ongoing' as const
export const BANNER_STATUS_UPCOMING = 'upcoming' as const
export type BannerStatus =
  | typeof BANNER_STATUS_PAST
  | typeof BANNER_STATUS_ONGOING
  | typeof BANNER_STATUS_UPCOMING

export const BANNER_STATUS_COLORS: Record<BannerStatus, string> = {
  [BANNER_STATUS_PAST]: 'grey',
  [BANNER_STATUS_ONGOING]: 'success',
  [BANNER_STATUS_UPCOMING]: 'primary',
}

export interface IBannerTimelineEntry {
  key: string
  occurrence: IBannerOccurrence
  start: DateTime
  // "Free Summon" banners have no end date
  end: DateTime | null
  status: BannerStatus
  dates: string
  relative: string
}
