import { describe, expect, it } from 'vitest'

import { getVeinHelp } from '~/utils/functions/veinHelp'

const KEYWORDS = [
  '【Divine Vein (Ice)】<br>Blocks foes. (Does not stack.)',
  '【Divine Vein (Ice)】<br>Blocks foes.',
  '【Divine Vein (Icicle)】<br>Changes to【Divine Vein (Vert)】.',
]

describe('getVeinHelp', () => {
  it('gives the shortest text of the vein, without its name', () => {
    expect(getVeinHelp(KEYWORDS, 'Ice')).toBe('Blocks foes.')
  })

  it('gives nothing for a vein without a text', () => {
    expect(getVeinHelp(KEYWORDS, 'Vert')).toBeUndefined()
  })
})
