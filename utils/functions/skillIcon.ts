// The icons of the skills are on the Skill_Passive{N}.png sprite sheets of the game:
// each one is a 1024x1024 image holding a 13x13 grid of 76x76 icons from its top left corner
// (the last 36 pixels are empty). Icons are numbered left to right, top to bottom, sheet after sheet.
export const SKILL_ICON_SIZE = 76
export const SKILL_SHEET_SIZE = 1024
const SKILL_ICONS_PER_ROW = 13
const SKILL_ICONS_PER_SHEET = SKILL_ICONS_PER_ROW * SKILL_ICONS_PER_ROW

const SKILL_SHEETS_URL = 'https://data.feh-peeler.com/assets/high/Common/UI'

// icon shared by all the base weapons: the icon of their weapon type is shown instead
export const GENERIC_WEAPON_ICON_ID = 1

export const getSkillIconPosition = (iconId: number) => {
  const sheet = Math.floor(iconId / SKILL_ICONS_PER_SHEET) + 1
  const index = iconId % SKILL_ICONS_PER_SHEET

  return {
    url: `${SKILL_SHEETS_URL}/Skill_Passive${sheet}.png`,
    x: (index % SKILL_ICONS_PER_ROW) * SKILL_ICON_SIZE,
    y: Math.floor(index / SKILL_ICONS_PER_ROW) * SKILL_ICON_SIZE,
  }
}
