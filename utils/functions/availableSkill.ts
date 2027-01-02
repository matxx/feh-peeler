import type { BattleState, Reach, UnitState } from 'feh-battle-simulator'

export interface AvailableSkill {
  type: 'style' | 'duo'
  // otherwise it is not spent, but something prevents it for now
  isUsable: boolean
}

// The Style or the Duo Skill that a unit still has.
// A unit with both can only call on its partner after its action.
export function getAvailableSkill(
  state: BattleState,
  unit: UnitState,
  { duo, style }: Pick<Reach, 'duo' | 'style'>,
): AvailableSkill | undefined {
  const isItsPhase = unit.team === state.phase
  if (style?.ready && !(isItsPhase && unit.acted))
    return { type: 'style', isUsable: isItsPhase }
  if (unit.duoSkill && (duo || !unit.duoUsed))
    return { type: 'duo', isUsable: duo }
}
