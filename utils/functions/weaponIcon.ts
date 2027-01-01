import {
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
