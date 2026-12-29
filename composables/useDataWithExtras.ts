/**
 * Load `<name>.json` with its extras (cf. `mergeExtras`): it is loaded once both are.
 */
export default function useDataWithExtras(
  name: string,
  data: Ref<unknown>,
  extras: Ref<unknown>,
) {
  const main = useData(`${name}.json`, `stores/data/${name}/load`, data)
  const more = useData(
    `${name}-extras.json`,
    `stores/data/${name}/loadExtras`,
    extras,
  )

  const isLoading = computed(() => main.isLoading.value || more.isLoading.value)
  const isLoaded = ref(false)

  async function load() {
    await Promise.all([main.load(), more.load()])
    isLoaded.value = true
  }

  return {
    isLoading,
    isLoaded,
    load,
  }
}
