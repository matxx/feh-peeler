import { SKILL_WEAPON, type ISkill } from '~/utils/types/skills'
import type { IUnit } from '~/utils/types/units'

// label of a skill added to a unit by a refine or a remix
export default function () {
  const { t } = useI18n()
  const storeDataSkillsUnits = useStoreDataSkillsUnits()

  function additionLabel(unit: IUnit, skill: ISkill) {
    // refined weapons are not in skills_units, but they have a refine kind
    if (skill.category === SKILL_WEAPON) {
      return skill.refine_kind ? t('skills.show.refine') : undefined
    }

    return storeDataSkillsUnits.bySkillIdByUnitId[unit.id]?.[skill.id]
      ?.addition_date
      ? t('skills.show.remix')
      : undefined
  }

  return { additionLabel }
}
