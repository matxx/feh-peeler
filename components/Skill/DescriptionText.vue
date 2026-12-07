<template>
  <div>
    <div
      v-for="(line, index) in lines"
      :key="index"
      :class="{ 'text-blue': line.isStyle }"
    >
      <template v-if="line.text">
        <template
          v-for="(part, partIndex) in line.parts"
          :key="partIndex"
        >
          <SkillKeyword
            v-if="part.isKeyword"
            :name="part.text"
            :keywords="keywords"
          />
          <span
            v-else
            v-text="part.text"
          />
        </template>
      </template>
      <template v-else>&nbsp;</template>
    </div>
  </div>
</template>

<script setup lang="ts">
// a style is defined by :
// - a name line : "―――― Some Name Style ――――"
// - a description : some text
// - an end line : "――――――――――――――――――――――――" (10+ "―")
const STYLE_NAME = /^―+[^―]+―+$/
const STYLE_END = /^―{10,}$/
// keywords are written like : "【Some Keyword】"
const KEYWORD = /(【[^】]*】)/

function toParts(text: string) {
  return text
    .split(KEYWORD)
    .filter((part) => part)
    .map((part) => ({ text: part, isKeyword: KEYWORD.test(part) }))
}

// keywords : keyword name (ex: "【Some Keyword】") => its description
const props = defineProps<{
  text: string
  keywords?: Record<string, string>
}>()

const lines = computed(() => {
  let isInStyle = false

  return props.text.split('<br>').map((text) => {
    if (STYLE_END.test(text)) {
      isInStyle = false
      return { text, parts: toParts(text), isStyle: true }
    }
    if (STYLE_NAME.test(text)) isInStyle = true

    return { text, parts: toParts(text), isStyle: isInStyle }
  })
})
</script>
