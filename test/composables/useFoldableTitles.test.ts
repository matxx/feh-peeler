import { describe, expect, it } from 'vitest'

import useFoldableTitles from '~/composables/useFoldableTitles'

type Line = { text: string; level?: 'phase' | 'title' }
const phase = (text: string): Line => ({ text, level: 'phase' })
const title = (text: string): Line => ({ text, level: 'title' })
const line = (text: string): Line => ({ text })

const START = [phase('P1'), title('T1'), line('a'), title('T2'), line('b')]

function setup(initial = START) {
  const lines = ref(initial)
  const { visibleLines, toggle } = useFoldableTitles(lines)
  return {
    lines,
    toggle,
    texts: () => visibleLines.value.map(({ line }) => line.text),
    visibleLines,
  }
}

describe('useFoldableTitles', () => {
  it('only unfolds the last title', () => {
    const { lines, texts } = setup()
    expect(texts()).toEqual(['P1', 'T1', 'T2', 'b'])
    lines.value = [...START, title('T3'), line('c')]
    expect(texts()).toEqual(['P1', 'T1', 'T2', 'T3', 'c'])
    lines.value = [...START, phase('P2'), title('T4'), line('d')]
    expect(texts()).toEqual(['P1', 'P2', 'T4', 'd'])
  })

  it('keeps what the user chooses', () => {
    const { lines, texts, toggle } = setup()
    toggle(1)
    toggle(3)
    expect(texts()).toEqual(['P1', 'T1', 'a', 'T2'])
    lines.value = [...START, title('T3'), line('c')]
    expect(texts()).toEqual(['P1', 'T1', 'a', 'T2', 'T3', 'c'])
  })

  it('forgets the choices about the lines which were undone', async () => {
    const { lines, texts, toggle } = setup()
    toggle(3)
    lines.value = START.slice(0, 3)
    await nextTick()
    lines.value = START
    expect(texts()).toEqual(['P1', 'T1', 'T2', 'b'])
  })

  it('cannot fold a title without content', () => {
    const { visibleLines } = setup([...START, phase('P2')])
    expect(visibleLines.value.map(({ isFoldable }) => isFoldable)).toEqual([
      true,
      false,
    ])
  })
})
