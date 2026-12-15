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
import max from 'lodash-es/max'
import compact from 'lodash-es/compact'

import type { IBannerOccurrence } from '~/utils/types/banners'
import type { ISkill } from '~/utils/types/skills'
import type { UnitId } from '~/utils/types/units'

const DOT_AVATAR_SIZE = 32
const DETAILS_AVATAR_SIZE = 24

const props = defineProps<{
  skill: ISkill
}>()

const storeDataUnits = useStoreDataUnits()
const storeDataBanners = useStoreDataBanners()
const storeDataSkillsUnits = useStoreDataSkillsUnits()
const storeDataSkillsAvailabilities = useStoreDataSkillsAvailabilities()

const ownerIds = computed(
  () =>
    storeDataSkillsAvailabilities.availabilitiesById[props.skill.baseId]
      ?.owner_ids || [],
)

// date from which each owner has the skill (undefined: since its release)
// - a remix adds skills to a unit after its release
// - a refine is available from its release date
const ownedSinceById = computed(
  () =>
    new Map(
      ownerIds.value.map((id) => [
        id,
        max(
          compact([
            storeDataSkillsUnits.bySkillIdByUnitId[id]?.[props.skill.baseId]
              ?.addition_date,
            props.skill.refine_kind && props.skill.release_date,
          ]),
        ),
      ]),
    ),
)

function ownedOn(id: UnitId, occurrence: IBannerOccurrence) {
  if (!ownedSinceById.value.has(id)) return false

  const ownedSince = ownedSinceById.value.get(id)
  return !ownedSince || occurrence.start_time >= ownedSince
}

// owners of the skill featured on each banner
const ownersByOccurrence = computed(
  () =>
    new Map(
      storeDataBanners
        .bannerOccurrencesOfUnits(ownerIds.value)
        .map((occurrence) => [
          occurrence,
          compact(
            occurrence.banner.unit_ids
              .filter((id) => ownedOn(id, occurrence))
              .map((id) => storeDataUnits.unitsById[id]),
          ),
        ]),
    ),
)

// banners featuring a unit that already had the skill
const occurrences = computed(() =>
  [...ownersByOccurrence.value]
    .filter(([, owners]) => owners.length)
    .map(([occurrence]) => occurrence),
)

function ownersOn(occurrence: IBannerOccurrence) {
  return ownersByOccurrence.value.get(occurrence) || []
}
</script>
