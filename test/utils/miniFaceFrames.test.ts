import { describe, expect, it } from 'vitest'
import MiniFace from '~/assets/sprite-sheets/MiniFace.json'
import { getMiniFaceFrames } from '~/utils/functions/miniFaceFrames'

describe('getMiniFaceFrames', () => {
  const names = MiniFace.frames.map((frame) => frame.name)

  it.each([undefined, 1, 2, 3, 4, 5])(
    'has a frame and a pane on the sheet for the rarity %s',
    (rarity) => {
      const { frame, pane } = getMiniFaceFrames(rarity)
      expect(names).toContain(frame)
      expect(names).toContain(pane)
    },
  )
})
