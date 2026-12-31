<template>
  <v-menu
    v-if="description"
    location="bottom"
    max-width="400"
    content-class="skill-keyword-tooltip"
    :offset="4"
    :close-on-content-click="false"
  >
    <template #activator="{ props: menuProps }">
      <!-- a button so keyboard users can open it (tab, then enter/space) -->
      <!-- enter must not reach the parent menu : it prevents the click -->
      <button
        v-bind="menuProps"
        type="button"
        class="text-yellow-darken-2"
        @keydown.enter.stop
        v-text="name"
      />
    </template>

    <!-- keyword descriptions can contain keywords : menus are nested -->
    <SkillDescriptionText
      :text="description"
      :keywords="keywords"
    />
  </v-menu>
  <span
    v-else
    class="text-yellow-darken-2"
    v-text="name"
  />
</template>

<script setup lang="ts">
// keywords : keyword name (ex: "【Some Keyword】") => its description
const props = defineProps<{
  name: string
  keywords?: Record<string, string>
}>()

const description = computed(() => props.keywords?.[props.name])
</script>
