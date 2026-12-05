<template>
  <div>
    <div
      v-for="(line, index) in lines"
      :key="index"
      :class="{ 'text-warning': line.isStyle }"
    >
      {{ line.text ? line.text : '&nbsp;' }}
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

const props = defineProps<{ text: string }>()

const lines = computed(() => {
  let isInStyle = false

  return props.text.split('<br>').map((text) => {
    if (STYLE_END.test(text)) {
      isInStyle = false
      return { text, isStyle: true }
    }
    if (STYLE_NAME.test(text)) isInStyle = true

    return { text, isStyle: isInStyle }
  })
})
</script>
