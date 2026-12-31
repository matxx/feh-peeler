<template>
  <BattleSimTextOnHover
    :text="unit.name"
    data-test="log-unit"
    @click="unit.unitId && storeGlobals.showUnit(unit.unitId)"
  >
    <img
      v-if="unit.image"
      :src="unit.image"
      alt=""
      class="portrait rounded"
      :class="`portrait--${unit.team}`"
    />
    <AppIconWeaponType
      v-else-if="unit.weapon"
      :weapon-type="unit.weapon"
      :size="28"
      class="portrait rounded bg-grey-darken-3"
      :class="`portrait--${unit.team}`"
    />
    <template v-else>{{ unit.name }}</template>
    <template #more>
      <span
        v-for="({ from, to }, i) in cooldowns"
        :key="i"
        class="d-flex align-center"
        data-test="cooldown"
      >
        <BattleSimCooldown class="mr-1" />
        <BattleSimCooldown :value="from" />
        <v-icon size="small">mdi-arrow-right-thin</v-icon>
        <BattleSimCooldown :value="to" />
      </span>
    </template>
  </BattleSimTextOnHover>
</template>

<script setup lang="ts">
import type { ILogUnit } from '~/utils/types/battle-simulator'
import type { CooldownChange } from '~/utils/functions/battleEvents'

const storeGlobals = useStoreGlobals()

defineProps<{
  unit: ILogUnit
  // what the line changed for this unit
  cooldowns?: CooldownChange[]
}>()
</script>

<style lang="scss" scoped>
.portrait {
  width: 28px;
  height: 28px;
  border: 2px solid;
}
.portrait--player {
  border-color: #2196f3;
}
.portrait--enemy {
  border-color: #f44336;
}
</style>
