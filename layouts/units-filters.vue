<template>
  <LayoutDefault>
    <v-navigation-drawer
      v-if="mounted"
      v-model="isDrawerOpen"
      :location="mobile ? 'bottom' : 'left'"
      :permanent="!mobile"
      :width="drawerWidth"
    >
      <v-overlay
        contained
        :model-value="isLoading"
        class="d-flex justify-space-around align-center"
      >
        <v-progress-circular
          indeterminate
          color="primary"
        />
      </v-overlay>

      <UnitDrawerAll
        ref="content"
        v-model:filters="filters"
        :sorters="sorters"
        :show-sorters="showSorters"
        :show-group-by="showGroupBy && !mobile"
        :show-name="!(showNameInPage && mobile)"
        :size-sorters="sizeSorters"
        :size-filters="sizeFilters"
        class="pa-3"
        @update:sorter="storeUnitsFilters.updateSorter"
      />
    </v-navigation-drawer>

    <div class="fill-height position-relative pa-3">
      <v-overlay
        contained
        :model-value="isLoading"
        class="d-flex justify-space-around align-center"
      >
        <v-progress-circular
          indeterminate
          color="primary"
        />
      </v-overlay>

      <slot />
    </div>
  </LayoutDefault>
</template>

<script setup lang="ts">
import LayoutDefault from '~/layouts/default.vue'
import {
  LOCAL_STORAGE_KEY,
  type IPayloadToSaveV1,
} from '~/utils/types/catalog-of-heroes'

const { mobile } = useDisplay()
const { mounted } = useMounted()

const storeGlobals = useStoreGlobals()
const { unitsFiltersDrawerIsOpen: isDrawerOpen } = storeToRefs(storeGlobals)

watch(
  mobile,
  (val) => {
    if (val) return

    isDrawerOpen.value = true
  },
  { immediate: true },
)

const { isLoading } = useDataStores([
  useStoreDataUnits(),
  useStoreDataUnitsAvailabilities(),
  useStoreDataUnitsStats(),
  useStoreDataSkills(),
  useStoreDataSkillsUnits(),
])

const DEFAULT_DRAWER_WIDTH = 275

const sizeSorters = 20
const sizeFilters = 20

const storeUnitsFilters = useStoreUnitsFilters()
const { filters, sorters } = storeToRefs(storeUnitsFilters)

const route = useRoute()
const getRouteBaseName = useRouteBaseName()
const showSorters = computed(() =>
  ['units-maximum-scores', 'units-grouped-by-stat'].includes(
    String(getRouteBaseName(route)),
  ),
)
const showGroupBy = computed(
  () => getRouteBaseName(route) === 'units-grouped-by-stat',
)
// on mobile, these pages display the name filter themselves
// (<UnitDrawerNameField with-open-button />), so the drawer does not
const showNameInPage = computed(() =>
  ['units', 'units-maximum-scores'].includes(String(getRouteBaseName(route))),
)

const content = useTemplateRef('content')
const container = computed<HTMLElement | undefined>(
  () => content.value?.$el.parentElement,
)
const { scrollbarWidth } = useScroll(container)
const drawerWidth = computed(() => DEFAULT_DRAWER_WIDTH + scrollbarWidth.value)

// retrieve owned units from local storage

const { updateOnMounted } = useLocalStorage(LOCAL_STORAGE_KEY)
updateOnMounted((data: IPayloadToSaveV1) => {
  storeUnitsFilters.setOwnedUnitIds(new Set(data.ownedUnitIds))
})
</script>
