import { HOSTED_SHEETS_URL } from '~/utils/functions/hostedSheets'
import type { HostedSprite } from '~/utils/types/hostedSprites'

// "Summon_Rarity.png" (hosted with the data) holds the parts of the summoning animation.
// The stars of the rarities 1 to 5 are on a row, one every 90 pixels, each in a 80x80 box.
const SHEET_WIDTH = 1024
const STAR_SIZE = 80
const STARS_LEFT = 5
const STARS_TOP = 395
const STARS_STEP = 90

/** star of a rarity, undefined when the game has none (4.5) */
export function getRarityIcon(rarity: number): HostedSprite | undefined {
  if (![1, 2, 3, 4, 5].includes(rarity)) return

  return {
    url: `${HOSTED_SHEETS_URL}/UI_Animation/Summon/Rarity/Summon_Rarity.png`,
    sheetWidth: SHEET_WIDTH,
    x: STARS_LEFT + (rarity - 1) * STARS_STEP,
    y: STARS_TOP,
    iconSize: STAR_SIZE,
  }
}
