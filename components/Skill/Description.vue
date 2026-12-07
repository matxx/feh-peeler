<template>
  <div v-if="description && description.full">
    <SkillDescriptionText
      :text="description.base"
      :keywords="keywords"
    />

    <div
      v-if="description.upgrade"
      class="mt-3 text-success"
    >
      <SkillDescriptionText
        :text="description.upgrade"
        :keywords="keywords"
      />
    </div>
  </div>
  <div v-else>
    <v-icon class="text-error"> mdi-cancel </v-icon>
  </div>
</template>

<script setup lang="ts">
import type { ISkill } from '~/utils/types/skills'
const props = defineProps<{ skill: ISkill }>()
const storeDataSkillsDescriptions = useStoreDataSkillsDescriptions()
const description = computed(
  () => storeDataSkillsDescriptions.byId[props.skill.id],
)

// keyword descriptions are written like : "【Some Keyword】<br>some text<br>..."
const KEYWORD_DESCRIPTION = /^(?<name>【[^】]+】)<br>(?<rest>.*)$/s

const keywords = computed(() => {
  const res: Record<string, string> = {}
  if (!description.value) return res

  const all = (description.value.base_keywords || []).concat(
    description.value.upgrade_keywords || [],
  )
  all.forEach((text) => {
    const match = KEYWORD_DESCRIPTION.exec(text)
    if (!match?.groups) return

    res[match.groups.name] = match.groups.rest
  })
  return res
})
</script>
