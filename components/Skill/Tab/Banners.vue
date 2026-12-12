<template>
  <BannerTimeline :occurrences="occurrences">
    <template #dot="{ occurrence }">
      <SkillTabBannersOwner
        v-for="unit in ownersOn(occurrence).slice(0, 1)"
        :key="unit.id"
        :unit="unit"
        :size="DOT_AVATAR_SIZE"
      />
    </template>

    <template #details="{ occurrence }">
      <div
        v-if="ownersOn(occurrence).length > 1"
        class="d-flex ga-1 my-1"
      >
        <SkillTabBannersOwner
          v-for="unit in ownersOn(occurrence).slice(1)"
          :key="unit.id"
          :unit="unit"
          :size="DETAILS_AVATAR_SIZE"
        />
      </div>
    </template>
  </BannerTimeline>
</template>

<script setup lang="ts">
import compact from 'lodash-es/compact'

import type { IBannerOccurrence } from '~/utils/types/banners'
import type { ISkill } from '~/utils/types/skills'

const DOT_AVATAR_SIZE = 32
const DETAILS_AVATAR_SIZE = 24

const props = defineProps<{
  skill: ISkill
}>()

const storeDataUnits = useStoreDataUnits()
const storeDataBanners = useStoreDataBanners()
const storeDataSkillsAvailabilities = useStoreDataSkillsAvailabilities()

const ownerIds = computed(
  () =>
    storeDataSkillsAvailabilities.availabilitiesById[props.skill.baseId]
      ?.owner_ids || [],
)
const ownerIdsSet = computed(() => new Set(ownerIds.value))

const occurrences = computed(() =>
  storeDataBanners.bannerOccurrencesOfUnits(ownerIds.value),
)

// owners of the skill featured on each banner
const ownersByOccurrence = computed(
  () =>
    new Map(
      occurrences.value.map((occurrence) => [
        occurrence,
        compact(
          occurrence.banner.unit_ids
            .filter((id) => ownerIdsSet.value.has(id))
            .map((id) => storeDataUnits.unitsById[id]),
        ),
      ]),
    ),
)

function ownersOn(occurrence: IBannerOccurrence) {
  return ownersByOccurrence.value.get(occurrence) || []
}
</script>
