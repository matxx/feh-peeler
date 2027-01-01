import { HOSTED_SHEETS_URL } from '~/utils/functions/hostedSheets'
import type { HostedSprite } from '~/utils/types/hostedSprites'

// The icons of the skills are on the Skill_Passive{N}.png sprite sheets of the game:
// each one is a 1024x1024 image holding a 13x13 grid of 76x76 icons from its top left corner
// (the last 36 pixels are empty). Icons are numbered left to right, top to bottom, sheet after sheet.
const SKILL_ICON_SIZE = 76
const SKILL_SHEET_SIZE = 1024
const SKILL_ICONS_PER_ROW = 13
const SKILL_ICONS_PER_SHEET = SKILL_ICONS_PER_ROW * SKILL_ICONS_PER_ROW

// icon shared by all the base weapons: the icon of their weapon type is shown instead
export const GENERIC_WEAPON_ICON_ID = 1

export const getSkillIconPosition = (iconId: number): HostedSprite => {
  const sheet = Math.floor(iconId / SKILL_ICONS_PER_SHEET) + 1
  const index = iconId % SKILL_ICONS_PER_SHEET

  return {
    url: `${HOSTED_SHEETS_URL}/UI/Skill_Passive${sheet}.png`,
    sheetWidth: SKILL_SHEET_SIZE,
    iconSize: SKILL_ICON_SIZE,
    x: (index % SKILL_ICONS_PER_ROW) * SKILL_ICON_SIZE,
    y: Math.floor(index / SKILL_ICONS_PER_ROW) * SKILL_ICON_SIZE,
  }
}
