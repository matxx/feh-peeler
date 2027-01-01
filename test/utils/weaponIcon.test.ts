import { describe, expect, it } from 'vitest'
import {
  getWeaponFamilyIcon,
  getWeaponIconCell,
  WEAPON_ICONS_GRID,
} from '~/utils/functions/weaponIcon'
import {
  SORTED_WEAPON_TYPES,
  WEAPON_A_BE,
  WEAPON_A_ME,
  WEAPON_A_ST,
  WEAPON_A_SW,
  WEAPON_AGGREGATED_TYPES,
  WEAPON_C_BE,
  WEAPON_C_ST,
  WEAPON_R,
  WEAPON_R_SW,
} from '~/utils/types/weapons'

describe('getWeaponIconCell', () => {
  it('has a different icon for each weapon type', () => {
    const columns = SORTED_WEAPON_TYPES.map(
      (type) => getWeaponIconCell(type)?.[0],
    )
    expect(new Set(columns).size).toBe(SORTED_WEAPON_TYPES.length)
    expect(columns).not.toContain(undefined)
    expect(WEAPON_ICONS_GRID).toEqual([24, 1])
  })

  it('follows the order of the game', () => {
    expect(getWeaponIconCell(WEAPON_R_SW)).toEqual([0, 0])
    expect(getWeaponIconCell(WEAPON_C_ST)).toEqual([15, 0])
    expect(getWeaponIconCell(WEAPON_C_BE)).toEqual([23, 0])
  })

  it('has no icon for the aggregated types', () => {
    for (const type of WEAPON_AGGREGATED_TYPES) {
      expect(getWeaponIconCell(type)).toBeUndefined()
    }
  })
})

describe('getWeaponFamilyIcon', () => {
  it('follows the order of the sheet', () => {
    expect(getWeaponFamilyIcon(WEAPON_A_SW)).toMatchObject({ x: 0, y: 0 })
    expect(getWeaponFamilyIcon(WEAPON_A_ST)).toMatchObject({ x: 336, y: 0 })
    expect(getWeaponFamilyIcon(WEAPON_A_BE)).toMatchObject({ x: 448, y: 0 })
  })

  it('uses the icon of the swords for the melee family', () => {
    expect(getWeaponFamilyIcon(WEAPON_A_ME)).toEqual(
      getWeaponFamilyIcon(WEAPON_A_SW),
    )
  })

  it('has no icon for the other types', () => {
    expect(getWeaponFamilyIcon(WEAPON_R)).toBeUndefined()
    expect(getWeaponFamilyIcon(WEAPON_R_SW)).toBeUndefined()
  })
})
