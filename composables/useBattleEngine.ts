import {
  createDatabase,
  createEngine,
  expandSkillEffects,
  type RawData,
} from 'feh-battle-simulator'

// the rules of the game, once every data file is loaded
export default function useBattleEngine() {
  const storeDataUnits = useStoreDataUnits()
  const storeDataUnitsStats = useStoreDataUnitsStats()
  const storeDataSkills = useStoreDataSkills()
  const storeDataSkillsUnits = useStoreDataSkillsUnits()
  const storeDataSkillsEffects = useStoreDataSkillsEffects()

  const { isLoading } = useDataStores([
    storeDataUnits,
    storeDataUnitsStats,
    storeDataSkills,
    storeDataSkillsUnits,
    storeDataSkillsEffects,
  ])

  const database = computed(() => {
    const { effects } = storeDataSkillsEffects
    if (isLoading.value || !effects || storeDataUnits.unitsCount === 0) return

    return markRaw(
      createDatabase({
        units: toRaw(storeDataUnits.unitsData),
        unitsStats: toRaw(storeDataUnitsStats.stats),
        skills: toRaw(storeDataSkills.skillsData),
        skillsUnits: toRaw(storeDataSkillsUnits.items),
        skillEffects: expandSkillEffects(toRaw(effects)),
      } as unknown as RawData),
    )
  })
  const engine = computed(
    () => database.value && markRaw(createEngine(database.value)),
  )

  return { isLoading, database, engine }
}
