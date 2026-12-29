// @vitest-environment nuxt
//
// The files made from the game are published before the ones made from the
// websites: until the next scrape, the units just added to the game have
// skills, but no availability, no page on the wiki and sometimes no release date.
import { beforeAll, describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createVuetify } from 'vuetify'
import { h, nextTick, render, type Component } from 'vue'

import SkillAvailability from '~/components/Skill/Availability.vue'
import SkillOwners from '~/components/Skill/Owners.vue'
import UnitAvailability from '~/components/Unit/Availability.vue'
import UnitTabBaseKit from '~/components/Unit/Tab/BaseKit.vue'
import UnitTabFodder from '~/components/Unit/Tab/Fodder.vue'
import UnitTabFodderValue from '~/components/Unit/Tab/FodderValue.vue'
import UnitTabSkills from '~/components/Unit/Tab/Skills.vue'

import type { ISkill, SkillId } from '~/utils/types/skills'
import type { UnitId } from '~/utils/types/units'
import { U_AV_OTHER } from '~/utils/types/units-availabilities'

let unitId: UnitId
let prf: ISkill
let refine: ISkill

async function mount(component: Component, props: Record<string, unknown>) {
  const vnode = h(component, props)
  vnode.appContext = useNuxtApp().vueApp._context
  const container = document.createElement('div')
  render(vnode, container)
  await nextTick()
  return container
}

const newUnit = () => useStoreDataUnits().unitsById[unitId]

beforeAll(async () => {
  // not installed in the app of the tests ; the i18n keys are enough here
  useNuxtApp()
    .vueApp.use(
      createI18n({ legacy: false, missingWarn: false, fallbackWarn: false }),
    )
    .use(createVuetify())

  const storeDataUnits = useStoreDataUnits()
  const storeDataSkills = useStoreDataSkills()
  const storeDataSkillsUnits = useStoreDataSkillsUnits()
  const storeDataUnitsAvailabilities = useStoreDataUnitsAvailabilities()
  const storeDataSkillsAvailabilities = useStoreDataSkillsAvailabilities()
  await Promise.all([
    useStoreDataAccents().load(),
    storeDataUnits.load(),
    storeDataSkills.load(),
    storeDataSkillsUnits.load(),
    storeDataUnitsAvailabilities.load(),
    storeDataSkillsAvailabilities.load(),
  ])

  // a unit with a refined exclusive weapon
  refine = storeDataSkills.skills.find(
    (skill) =>
      skill.refine_kind &&
      skill.is_prf &&
      storeDataSkillsUnits.ownerIdsOfSkill(skill.baseId).length === 1,
  )!
  prf = storeDataSkills.skillsById[refine.baseId]
  unitId = storeDataSkillsUnits.ownerIdsOfSkill(prf.id)[0]

  // remove what is scraped
  const skillIds = new Set<SkillId>([refine.id, prf.id])
  storeDataUnitsAvailabilities.availabilities =
    storeDataUnitsAvailabilities.availabilities.filter((x) => x.id !== unitId)
  storeDataSkillsAvailabilities.availabilities =
    storeDataSkillsAvailabilities.availabilities.filter(
      (x) => !skillIds.has(x.id),
    )
  storeDataUnits.unitsExtras = storeDataUnits.unitsExtras.filter(
    (x) => x.id !== unitId,
  )
  storeDataUnits.unitsData = storeDataUnits.unitsData.map((unit) =>
    unit.id === unitId ? { ...unit, release_date: undefined } : unit,
  )
})

describe('a unit without scraped data', () => {
  it('is in the lists of units, with an unknown availability', () => {
    const storeDataUnits = useStoreDataUnits()

    const unit = storeDataUnits.unitsWithAvailability.find(
      (x) => x.id === unitId,
    )
    expect(unit?.availability).toBe(U_AV_OTHER)
    expect(storeDataUnits.unitsWithAvailability).toHaveLength(
      storeDataUnits.unitsCount,
    )
  })

  it('is not grouped by month without a release date', () => {
    const storeDataUnits = useStoreDataUnits()

    expect(storeDataUnits.unitsWithReleaseDate).toHaveLength(
      storeDataUnits.unitsCount - 1,
    )
    expect(
      Object.keys(storeDataUnits.unitsByReleaseYearMonth).filter(
        (month) => !/^\d{4}-\d{2}$/.test(month),
      ),
    ).toEqual([])
  })

  it('can use its exclusive weapon and its refine', async () => {
    const otherUnit = useStoreDataUnits().units.find((x) => x.id !== unitId)!

    // this store must be created in a component (cf. `useI18n`)
    await mount(
      {
        setup() {
          const { isSkillIdAvailableToUnit } = useStoreSkillsFilters()
          expect(isSkillIdAvailableToUnit(prf.id, newUnit())).toBe(true)
          expect(isSkillIdAvailableToUnit(refine.id, newUnit())).toBe(true)
          expect(isSkillIdAvailableToUnit(prf.id, otherUnit)).toBe(false)
          return () => null
        },
      },
      {},
    )
    expect.assertions(3)
  })

  it('shows no availability', async () => {
    const container = await mount(UnitAvailability, {
      unit: newUnit(),
      tileSize: 40,
      showAll: true,
    })
    expect(container.textContent).toBe('')

    const containerSkill = await mount(SkillAvailability, {
      skill: prf,
      tileSize: 40,
    })
    expect(containerSkill.textContent).toBe('')
  })

  it.each([
    ['base kit', UnitTabBaseKit],
    ['skills', UnitTabSkills],
    ['fodder', UnitTabFodder],
    ['fodder value', UnitTabFodderValue],
  ])('shows its skills in the tab "%s"', async (_name, component) => {
    const container = await mount(component, { unit: newUnit(), size: 40 })
    expect(container.textContent).toContain(prf.name)
  })

  it('is an owner of its exclusive weapon and of its refine', async () => {
    for (const skill of [prf, refine]) {
      const container = await mount(SkillOwners, { skill, tileSize: 40 })
      expect(container.querySelectorAll('tbody tr')).toHaveLength(1)
    }
  })
})
