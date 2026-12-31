interface Line {
  // "phase" contains the titles which follow, "title" the other lines
  level?: 'phase' | 'title'
}

// lines under their titles: only the last title is unfolded, unless the user chooses otherwise
export default function useFoldableTitles<T extends Line>(lines: Ref<T[]>) {
  // by index: lines are only added at the end, or removed from it
  const choices = ref<(boolean | undefined)[]>([])
  watch(
    () => lines.value.length,
    (length) => {
      choices.value.splice(length)
    },
  )

  const nested = computed(() => {
    let phase: number | undefined
    let title: number | undefined
    return lines.value.map((line, index) => {
      let parents = [phase, title]
      if (line.level === 'phase') {
        parents = []
        phase = index
        title = undefined
      } else if (line.level === 'title') {
        parents = [phase]
        title = index
      }
      return { line, index, parents: parents.filter((p) => p !== undefined) }
    })
  })
  const withContent = computed(
    () => new Set(nested.value.flatMap(({ parents }) => parents)),
  )
  // the last title and its phase
  const unfoldedByDefault = computed(() => {
    const last = nested.value.at(-1)
    return last ? [...last.parents, last.index] : []
  })

  const isUnfolded = (index: number) =>
    choices.value[index] ?? unfoldedByDefault.value.includes(index)
  function toggle(index: number) {
    choices.value[index] = !isUnfolded(index)
  }

  const visibleLines = computed(() =>
    nested.value
      .filter(({ parents }) => parents.every(isUnfolded))
      .map(({ line, index }) => ({
        line,
        index,
        isFoldable: withContent.value.has(index),
        isUnfolded: isUnfolded(index),
      })),
  )

  return { visibleLines, toggle }
}
