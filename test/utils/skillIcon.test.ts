import { describe, expect, it } from 'vitest'
import {
  getCaptainSkillIconPosition,
  getSkillIconPosition,
} from '~/utils/functions/skillIcon'

describe('getSkillIconPosition', () => {
  it.each([
    [0, 1, 0, 0],
    [27, 1, 76, 152],
    [168, 1, 912, 912],
    [169, 2, 0, 0],
    [2656, 16, 304, 684],
  ])('finds the icon %i on the sheet %i', (iconId, sheet, x, y) => {
    const position = getSkillIconPosition(iconId)

    expect(position.url).toMatch(new RegExp(`/Skill_Passive${sheet}\\.png$`))
    expect(position).toMatchObject({ x, y })
  })
})

describe('getCaptainSkillIconPosition', () => {
  it.each([
    [2, 1, 152, 0],
    [29, 1, 228, 152],
    [169, 2, 0, 0],
  ])('finds the icon %i on the sheet %i', (iconId, sheet, x, y) => {
    const position = getCaptainSkillIconPosition(iconId)

    expect(position.url).toMatch(
      new RegExp(`/UI/RealTimePvP/Skill_Captain${sheet}\\.png$`),
    )
    expect(position).toMatchObject({ x, y })
  })
})
