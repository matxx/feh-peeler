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
  const storeDataEnemies = useStoreDataEnemies()

  const { isLoading } = useDataStores([
    storeDataUnits,
    storeDataUnitsStats,
    storeDataSkills,
    storeDataSkillsUnits,
    storeDataSkillsEffects,
    storeDataEnemies,
  ])

  const database = computed(() => {
    const { effects } = storeDataSkillsEffects
    const { units, unitsById } = storeDataUnits
    if (isLoading.value || !effects || units.length === 0) return

    return markRaw(
      createDatabase({
        // the name that the engine gives back, in its events for example
        units: toRaw(storeDataUnits.unitsData).map((unit) => ({
          ...unit,
          full_name: unitsById[unit.id]?.nameForDisplay ?? unit.full_name,
        })),
        unitsStats: toRaw(storeDataUnitsStats.stats),
        skills: toRaw(storeDataSkills.skillsData),
        skillsUnits: toRaw(storeDataSkillsUnits.items),
        skillEffects: expandSkillEffects(toRaw(effects)),
        enemies: toRaw(storeDataEnemies.enemies),
      } as unknown as RawData),
    )
  })
  const engine = computed(
    () => database.value && markRaw(createEngine(database.value)),
  )

  return { isLoading, database, engine }
}
