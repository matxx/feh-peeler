<template>
  <v-container fluid>
    <p class="mb-3 text-medium-emphasis">
      Examples of the simplified skill descriptions rendered by feh-extractor:
      the raw text on the left, the component on the right.
    </p>

    <template
      v-for="example in EXAMPLES"
      :key="example.name"
    >
      <v-divider />
      <v-row class="my-1">
        <v-col cols="12">
          <h3 class="text-subtitle-1 font-weight-bold">{{ example.name }}</h3>
        </v-col>
        <v-col
          cols="12"
          md="6"
        >
          <v-code class="d-block text-pre-wrap">{{ example.text }}</v-code>
        </v-col>
        <v-col
          cols="12"
          md="6"
        >
          <SkillDescriptionSimplified :text="example.text" />
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup lang="ts">
// real outputs of the feh-extractor renderer, hard-coded until the data feed has them
const EXAMPLES: { name: string; text: string }[] = [
  {
    name: 'Axe of Dusk',
    text: '- [Canto (Dist. +1; Max 4)]\n- Special cooldown -1\n- start of player/enemy phase:\n  - {foes} ≤2 of another foe Spd/Def-7, [Discord], [Deep Wounds] (until next action)\n- if {unit}{initiates} or {foe} HP ≥ 75%:\n  - {unit} A/S/D/R+14{*:number of foes within 3 rows or 3 columns centered on unit × 3, + 5 (max 14)}\n  - +∞{*:Y = total number of Bonuses and Penalties active on foe and any foe within 2 spaces of foe, excluding stat bonuses and stat penalties, × 3; excluding area-of-effect Specials} damage\n  - {unit} Special charge +1/attack\n  - if Spd check -25 allows a follow-up:\n    - [Potent Follow X%]',
  },
  {
    name: 'Death Blow 4',
    text: '- if {unit}{initiates}:\n  - {unit} Atk+8',
  },
  {
    name: 'Distant Counter',
    text: '- counter any range',
  },
  {
    name: 'Swift Sparrow 2',
    text: '- if {unit}{initiates}:\n  - {unit} Atk/Spd+4',
  },
  {
    name: 'Atk/Spd Finish 4',
    text: '- if {ally} ≤3 of {unit}:\n  - {unit} Atk/Spd+7\n  - if {unit} special ready or triggered:\n    - deals +5 damage during combat (except when dealing damage with area-of-effect Specials), and when unit deals damage to foe\n    - {unit} heal 7',
  },
  {
    name: 'Close Call 4',
    text: '- {foe} Spd/Def-4\n- if a skill compares Spd:\n  - {unit} Spd counts as +7 when compared\n- if {unit} Spd > {foe} Spd:\n  - dodge\n- if {unit}{initiates}:\n  - move away (after combat)',
  },
  {
    name: 'Pulse Smoke 3',
    text: '- {target}+{foes} ≤2 of {target} cooldown +1 (after combat)',
  },
  {
    name: 'Null Follow-Up 3',
    text: '- neutralize follow up blockers',
  },
  {
    name: 'Wings of Mercy 3',
    text: "- if an ally's HP ≤ 50%:\n  - warp ≤1 of {ally}",
  },
  {
    name: 'Phantom Res 1',
    text: '- if a skill compares Res:\n  - {unit} Res counts as +5 when compared',
  },
  {
    name: 'Bonfire',
    text: "- +∞{*:50% of unit's Def} damage",
  },
  {
    name: 'Crimean Scepter',
    text: '- Special cooldown -1\n- start of turn, if {ally} ≤2 of {unit}:\n  - grants Atk/Spd+6 and the following status to unit and allies within 2 spaces for 1 turn: "If unit initiates combat\n  - unit makes a guaranteed follow-up attack." If unit initiates combat or is within 2 spaces of an ally\n  - {unit} Atk/Spd+6\n  - {unit} Atk/Spd+∞{*:highest respective Atk/Spd bonuses among unit and allies within 2 spaces × 1.5}',
  },
  {
    name: 'A/S Incite Hone',
    text: '- start of turn, if {ally} ≤2 of {unit}:\n  - {unit}+{allies} ≤2 Atk/Spd+6, [Incited] (for 1 turn)\n- {unit} Atk/Spd+∞{*:number of allies on the map with the【Incited】 effect + 2}',
  },
  {
    name: 'Heavenly Wings',
    text: '- [Canto (Dist. +1; Max 4)]\n- start of combat, if {unit} HP ≥ 25%:\n  - {foe} Atk/Spd/Def-14{*:5 + number of spaces from start position to end position of whoever initiated combat × 3 (max 14)}\n  - neutralize follow up blockers\n  - {unit} Special charge +1/attack\n  - {unit} cooldown -1',
  },
  {
    name: 'Bolt Axe',
    text: "- Def+3\n- lower def res\n- counter any range\n- At the start of turns 1-3\n- fixed damage\n- for {foes} 3×3:\n  - {foe} Atk/Def-5\n  - damage taken\n  - foe suffers guaranteed follow-up attacks\n- start of combat, if {unit} HP ≥ 25%:\n  - {foe} Atk/Def-∞{*:20% of unit's Def at start of combat}\n  - +20% of {unit} Def damage\n  - -20% of {unit} Def damage from {foe} attacks\n- {style} Range: 2 Style:\n  - attack range\n- range treated as\n- {style} :",
  },
  {
    name: 'Guiding Lance',
    text: '- Special cooldown -1\n- counter any range\n- start of turn:\n  - grants Atk/Spd 【Great Talent】+2 to unit and allies within 3 rows or 3 columns centered on unit\n- after combat, if {unit} attacked:\n  - grants Atk/Spd 【Great Talent】+4 to unit and allies within 3 rows or 3 columns centered on unit\n- {unit} A/S/D/R+15\n- +25 damage\n- -15 damage from {foe} attacks\n- -15 damage from {foe} Specials\n- neutralize unit special charge penalty\n- {style} Sublime Heaven Style:\n  - attack range\n- {unit} cooldown -1\n- if {foe} dragon/beast damage and {unit} special triggers:\n  - +20% of {unit} Atk damage\n- range treated as\n- {style} :',
  },
  {
    name: 'Potent Assault',
    text: "- if {unit}{initiates} or {ally} ≤2 of {unit}:\n  - {foe} Spd/Def-4\n  - +∞{*:20% of the greater of unit's Spd or Def} damage\n  - pierce damage reduction\n  - if Spd check -25 allows a follow-up:\n    - [Potent Follow X%]",
  },
  {
    name: 'Flow Flight 2',
    text: '- if {unit}{initiates} and {unit} HP ≥ 50%:\n  - neutralize unit follow up prevention\n  - if {unit} Spd ≥ {foe} Spd-10:\n    - deals damage during combat = 50% of difference between Def stats\n    - -∞{*:50% of that difference} damage from {foe} attacks',
  },
  {
    name: 'Fluttering Fan',
    text: "- Special cooldown -1\n- if {ally} 3×3 of {unit}:\n  - {unit} A/S/D/R+∞{*:5 + number of foes within 3 rows or 3 columns centered on unit × 3}\n  - neutralize bonuses\n  - if {unit} can trigger special:\n    - {unit} cooldown -1\n  - if unit's HP ≤ 99% when triggering their Special:\n    - +10 damage\n- if {ally} 3×3 of {unit} and {unit} Spd > {foe} Spd:\n  - {foe} prevent counter\n- if {ally} can trigger special, for {allies} 3×3:\n  - neutralizes effects that inflict \"Special cooldown charge -X\" on ally\n  - ally before ally's first attack during their combat cooldown -1\n  - if ally's HP ≤ 99% when triggering their Special, ally deals +10 damage",
  },
  {
    name: 'Rouse Atk/Res 4',
    text: '- start of turn, if no {ally} ≤1 of {unit}:\n  - {unit} Atk/Res+6, [Null Panic] (for 1 turn)',
  },
  {
    name: 'Forever Yours',
    text: '- [Canto (Dist. +1; Max 4)]\n- if {unit}{initiates} or {ally} ≤3 of {unit}:\n  - {unit} A/S/D/R+4\n  - -40% damage from attacks during combat\n  - neutralize special charge effects\n- After unit acts, if an ally within 3 spaces of unit enters into combat\n- another action',
  },
  {
    name: "Hoðr's Zeal II",
    text: '- [Canto (Rem. +1)]\n- start of turn:\n  - closest foes and foes within 2 spaces of those foes Spd/Def-7, [Exposure] (until next action)\n- +20% of {unit} Atk damage\n- {foe} Spd/Def-5\n- neutralize penalties\n- if {unit}{initiates}:\n  - desperation',
  },
  {
    name: 'Dual Support 3',
    text: '- for {unit}+{allies} 3×3:\n  - {unit} Atk/Spd+3\n  - +3 damage\n  - -3 damage from {foe} first attack',
  },
  {
    name: 'Spur Res 1',
    text: '- {allies} ≤1 Res+2',
  },
  {
    name: 'Threaten Def 2',
    text: '- start of turn:\n  - {foes} ≤2 Def-4 (until next action)',
  },
  {
    name: 'B Duel Infantry 2',
    text: "- HP+4\n- if unit is 5★ and level 40 and unit's stats total less than 165:\n  - treats unit's stats as 165 in modes like Arena",
  },
  {
    name: 'Squad Ace BZ 1',
    text: '- Atk/Spd/Res+1',
  },
]
</script>
