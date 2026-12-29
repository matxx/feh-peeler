// @vitest-environment nuxt
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('$fetch', fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useData', () => {
  it('requests the file once', async () => {
    fetchMock.mockResolvedValue([1])
    const data = ref()
    const { load, isLoaded, isLoading } = useData('a.json', 'test', data)

    const loads = [load(), load()]
    expect(isLoading.value).toBe(true)
    await Promise.all(loads)
    await load()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(data.value).toEqual([1])
    expect([isLoaded.value, isLoading.value]).toEqual([true, false])
  })

  it('requests the file again after a failure', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'))
    fetchMock.mockResolvedValue([1])
    const data = ref<number[]>([])
    const { load, isLoaded } = useData('a.json', 'test', data)

    await load()
    // the pages are still displayed
    expect([isLoaded.value, data.value]).toEqual([true, []])

    await load()
    await load()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(data.value).toEqual([1])
  })
})

describe('useDataWithExtras', () => {
  it('is loaded once both files are', async () => {
    let resolveExtras!: (value: unknown) => void
    fetchMock.mockImplementation((url: string) =>
      url.endsWith('/units-extras.json')
        ? new Promise((resolve) => (resolveExtras = resolve))
        : Promise.resolve(['unit']),
    )
    const data = ref()
    const extras = ref()
    const { load, isLoaded, isLoading } = useDataWithExtras(
      'units',
      data,
      extras,
    )

    const loading = load()
    await vi.waitFor(() => expect(data.value).toEqual(['unit']))
    expect([isLoaded.value, isLoading.value]).toEqual([false, true])

    resolveExtras(['extra'])
    await loading
    expect(extras.value).toEqual(['extra'])
    expect([isLoaded.value, isLoading.value]).toEqual([true, false])
  })
})
