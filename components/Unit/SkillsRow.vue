<template>
  <tr>
    <th
      v-if="index === 0"
      :rowspan="categorySkillsCount"
      class="border-b-lg"
    >
      <SkillImgCategory
        :category="category"
        :size="size / 2"
      />
    </th>
    <td :class="classes">
      <div class="d-flex align-center">
        <NuxtLink
          class="d-flex align-center"
          href="#"
          @click.prevent="storeGlobals.showSkill(skill.id, TAB_OWNERS)"
        >
          <SkillImg
            v-show="SKILL_CATEGORIES_WITH_ICON.includes(category)"
            :skill="skill"
            :size="size / 2"
            class="mr-2"
          />
          {{ skill.name }}
        </NuxtLink>
        <SkillChipAddition
          :unit="unit"
          :skill="skill"
          size="x-small"
        />
      </div>
    </td>
    <td :class="classes">
      <v-sheet class="d-flex align-center">
        <UnitSkillEquippedRarity
          :unit="unit"
          :skill="skill"
          :tile-size="(size * 3) / 4"
        />
      </v-sheet>
    </td>
    <td :class="classes">
      <v-sheet class="d-flex align-center">
        <UnitSkillUnlockRarity
          :unit="unit"
          :skill="baseSkill"
          :tile-size="(size * 3) / 4"
        />
      </v-sheet>
    </td>
  </tr>
</template>

<script setup lang="ts">
import {
  SKILL_CATEGORIES_WITH_ICON,
  TAB_OWNERS,
  type ISkill,
  type SkillCategory,
} from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'

const props = defineProps<{
  unit: IUnit
  category: SkillCategory
  categorySkillsCount: number
  skill: ISkill
  index: number
  isLastOfLine: boolean
  size: number
}>()

const storeGlobals = useStoreGlobals()
const storeDataSkills = useStoreDataSkills()

// refined weapons are not in skills_units: use their base weapon
const baseSkill = computed(
  () => storeDataSkills.skillsById[props.skill.baseId] || props.skill,
)

const isLastRow = computed(() => props.index === props.categorySkillsCount - 1)
const classes = computed(() => ({
  'border-b-lg': isLastRow.value,
  'border-b-md': props.isLastOfLine,
}))
</script>
