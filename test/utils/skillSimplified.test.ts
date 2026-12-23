import { describe, expect, it } from 'vitest'

import {
  parseSimplified,
  tokenizeSimplified,
} from '~/utils/functions/skillSimplified'

describe('tokenizeSimplified', () => {
  it('splits icons, keywords, calculations and text', () => {
    expect(
      tokenizeSimplified(
        '{unit} A/S/D/R+14{*:foes × 3 (max 14)} and [Potent Follow X%]',
      ),
    ).toEqual([
      { kind: 'icon', icon: 'unit' },
      { kind: 'text', text: ' A/S/D/R+14' },
      { kind: 'calculation', detail: 'foes × 3 (max 14)' },
      { kind: 'text', text: ' and ' },
      { kind: 'keyword', name: 'Potent Follow X%' },
    ])
  })

  it('keeps an unknown placeholder as text', () => {
    expect(tokenizeSimplified('{dragon} Atk+5')).toEqual([
      { kind: 'text', text: '{dragon}' },
      { kind: 'text', text: ' Atk+5' },
    ])
  })
})

describe('parseSimplified', () => {
  it('reads the depth of each bullet', () => {
    const lines = parseSimplified(
      '- if {unit}{initiates}:\n  - {unit} Atk+6\n    - [Canto (1)]',
    )
    expect(lines.map((line) => line.depth)).toEqual([0, 1, 2])
    expect(lines[0].tokens).toEqual([
      { kind: 'text', text: 'if ' },
      { kind: 'icon', icon: 'unit' },
      { kind: 'icon', icon: 'initiates' },
      { kind: 'text', text: ':' },
    ])
  })
})
