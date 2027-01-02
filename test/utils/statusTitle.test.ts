import { describe, expect, it } from 'vitest'

import { statusTitle } from '~/utils/functions/statusTitle'

describe('statusTitle', () => {
  it.each([
    'Panic',
    'Null Follow-Up',
    'Goddess of Fate',
    'Canto (1)',
    'Range: 2 Style',
    "Prof's Guidance Skill",
    'Share Spoils+',
  ])('puts the keyword "%s" in brackets', (text) => {
    expect(statusTitle(text)).toBe(`【${text}】`)
  })

  it.each([
    'Effective against dragons',
    'Unit cannot counterattack',
    'Neutralizes "effective against flying" bonuses',
  ])('leaves the sentence "%s"', (text) => {
    expect(statusTitle(text)).toBe(text)
  })
})
