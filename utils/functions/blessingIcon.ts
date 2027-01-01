import { SORTED_ELEMENTS, type Element } from '~/utils/types/elements'

// "Icon_Blessing.png" (blessing sprite sheet): a column per element (same order as SORTED_ELEMENTS), and 4 rows:
// - blessings
// - legendary heroes / mythic heroes without extra effect
// - chosen heroes / mythic heroes with an extra effect
// - mythic heroes with two extra effects
export const BLESSING_ICONS_GRID: [number, number] = [SORTED_ELEMENTS.length, 4]

// row of the icon of a mythic hero
export type MythicIcon = 1 | 2 | 3

interface HeroWithElement {
  element?: Element
  is_legendary?: true
  is_chosen?: true
  is_mythic?: true
  mythic_icon?: MythicIcon
}

/** column and row of the icon of a blessing */
export function getBlessingCell(element: Element): [number, number] {
  return [SORTED_ELEMENTS.indexOf(element), 0]
}

/** column and row of the icon of the chosen heroes of an element */
export function getChosenCell(element: Element): [number, number] {
  return [SORTED_ELEMENTS.indexOf(element), 2]
}

/** column and row of the icon of a legendary, chosen or mythic hero */
export function getHeroBlessingCell(
  hero: HeroWithElement,
): [number, number] | undefined {
  if (!hero.element) return

  const column = SORTED_ELEMENTS.indexOf(hero.element)
  if (hero.is_legendary) return [column, 1]
  if (hero.is_chosen) return getChosenCell(hero.element)
  if (hero.is_mythic) return [column, hero.mythic_icon ?? 1]
}
