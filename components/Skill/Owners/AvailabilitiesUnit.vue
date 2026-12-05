<template>
  <tr>
    <td>
      <NuxtLink
        href="#"
        @click.prevent="storeGlobals.showUnit(unit.id, TAB_FODDER)"
      >
        <div class="d-flex align-center">
          <CompoUnitThumbnail
            :unit="unit"
            :size="tileSize"
            :size-corner="tileSize / 3"
          />
          <div v-show="!mobile">
            {{ unit.abbreviated_name }}
          </div>
        </div>
      </NuxtLink>
    </td>
    <td>
      <UnitAvailability
        :unit="unit"
        :tile-size="tileSize"
      />
    </td>
    <td>
      <UnitSkillUnlockRarity
        :unit="unit"
        :skill="baseSkill"
        :tile-size="(tileSize * 3) / 4"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import type { ISkill } from '~/utils/types/skills'
import { TAB_FODDER, type IUnit } from '@/utils/types/units'

const props = withDefaults(
  defineProps<{
    skill: ISkill
    unit: IUnit
    tileSize: number
    size?: number
    sizeCorner?: number
  }>(),
  { size: 80, sizeCorner: 30 },
)

const { mobile } = useDisplay()
const storeGlobals = useStoreGlobals()
const storeDataSkills = useStoreDataSkills()

// refined weapons are not in skills_units: use their base weapon
const baseSkill = computed(
  () => storeDataSkills.skillsById[props.skill.baseId] || props.skill,
)
</script>
