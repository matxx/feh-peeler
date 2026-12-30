import { describe, expect, it } from 'vitest'
import { jsonToBase64 } from '~/utils/functions/base64'
import parseSavedJson from '~/utils/functions/parseSavedJson'
import {
  decodeTeamInScoreCalc,
  decodeUnitInstanceInScoreCalc,
  SCT_CODE_PREFIX,
  SCU_CODE_PREFIX,
} from '~/utils/types/score-calc'

const OLD_ID = 'PID_シャロン22025味方'
const NEW_ID = 'PID_シャロン2味方'

describe('parseSavedJson', () => {
  it('replaces the old ids at any depth', () => {
    const saved = (id: string) => ({
      version: 1,
      ownedUnitIds: ['PID_シャロン', id],
      units: [{ id, chosenHeroId: null, skillIds: { weapon: 'SID_剣' } }],
    })

    expect(parseSavedJson(JSON.stringify(saved(OLD_ID)))).toEqual(saved(NEW_ID))
  })

  it('keeps the texts which only contain an old id', () => {
    const saved = { notes: `see ${OLD_ID}` }

    expect(parseSavedJson(JSON.stringify(saved))).toEqual(saved)
  })

  it('is used by the score calc codes', () => {
    const unit = `${SCU_CODE_PREFIX}${jsonToBase64({ id: OLD_ID })}`
    const team = `${SCT_CODE_PREFIX}${jsonToBase64(Array(4).fill({ id: OLD_ID }))}`

    expect(decodeUnitInstanceInScoreCalc(unit).id).toBe(NEW_ID)
    expect(decodeTeamInScoreCalc(team).map(({ id }) => id)).toEqual(
      Array(4).fill(NEW_ID),
    )
  })
})
