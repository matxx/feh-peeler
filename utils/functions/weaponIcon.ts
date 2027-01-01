import { HOSTED_SHEETS_URL } from '~/utils/functions/hostedSheets'
import type { HostedSprite } from '~/utils/types/hostedSprites'
import {
  WEAPON_A_ME,
  WEAPON_A_SW,
  WEAPON_A_LA,
  WEAPON_A_AX,
  WEAPON_A_BO,
  WEAPON_A_DA,
  WEAPON_A_TO,
  WEAPON_A_ST,
  WEAPON_A_BR,
  WEAPON_A_BE,
  WEAPON_R_SW,
  WEAPON_B_LA,
  WEAPON_G_AX,
  WEAPON_R_BO,
  WEAPON_B_BO,
  WEAPON_G_BO,
  WEAPON_C_BO,
  WEAPON_R_DA,
  WEAPON_B_DA,
  WEAPON_G_DA,
  WEAPON_C_DA,
  WEAPON_R_TO,
  WEAPON_B_TO,
  WEAPON_G_TO,
  WEAPON_C_TO,
  WEAPON_C_ST,
  WEAPON_R_BR,
  WEAPON_B_BR,
  WEAPON_G_BR,
  WEAPON_C_BR,
  WEAPON_R_BE,
  WEAPON_B_BE,
  WEAPON_G_BE,
  WEAPON_C_BE,
  type ExtendedWeaponType,
  type WeaponType,
} from '~/utils/types/weapons'

// "Icon_Weapon.png" (status sprite sheet): a single row, in the order of the weapon types in the game
const WEAPON_ICONS: WeaponType[] = [
  WEAPON_R_SW,
  WEAPON_B_LA,
  WEAPON_G_AX,
  WEAPON_R_BO,
  WEAPON_B_BO,
  WEAPON_G_BO,
  WEAPON_C_BO,
  WEAPON_R_DA,
  WEAPON_B_DA,
  WEAPON_G_DA,
  WEAPON_C_DA,
  WEAPON_R_TO,
  WEAPON_B_TO,
  WEAPON_G_TO,
  WEAPON_C_TO,
  WEAPON_C_ST,
  WEAPON_R_BR,
  WEAPON_B_BR,
  WEAPON_G_BR,
  WEAPON_C_BR,
  WEAPON_R_BE,
  WEAPON_B_BE,
  WEAPON_G_BE,
  WEAPON_C_BE,
]

export const WEAPON_ICONS_GRID: [number, number] = [WEAPON_ICONS.length, 1]

/** column and row of the icon of a weapon type, undefined for the aggregated types (a color or a family) */
export function getWeaponIconCell(
  weaponType: ExtendedWeaponType,
): [number, number] | undefined {
  const column = WEAPON_ICONS.findIndex((type) => type === weaponType)
  return column === -1 ? undefined : [column, 0]
}

// "Icon_Weapon_Bonus.png" (hosted with the data): a single row of 56x56 icons
const WEAPON_FAMILY_ICON_SIZE = 56
const WEAPON_FAMILY_ICONS: ExtendedWeaponType[] = [
  WEAPON_A_SW,
  WEAPON_A_LA,
  WEAPON_A_AX,
  WEAPON_A_BO,
  WEAPON_A_DA,
  WEAPON_A_TO,
  WEAPON_A_ST,
  WEAPON_A_BR,
  WEAPON_A_BE,
]

/** icon of a weapon family, undefined for the other types (the melee family uses the icon of the swords) */
export function getWeaponFamilyIcon(
  weaponType: ExtendedWeaponType,
): HostedSprite | undefined {
  const column = WEAPON_FAMILY_ICONS.indexOf(
    weaponType === WEAPON_A_ME ? WEAPON_A_SW : weaponType,
  )
  if (column === -1) return

  return {
    url: `${HOSTED_SHEETS_URL}/UI/BoardGame/Icon_Weapon_Bonus.png`,
    sheetWidth: WEAPON_FAMILY_ICONS.length * WEAPON_FAMILY_ICON_SIZE,
    x: column * WEAPON_FAMILY_ICON_SIZE,
    y: 0,
    iconSize: WEAPON_FAMILY_ICON_SIZE,
  }
}
