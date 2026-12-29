import keyBy from 'lodash-es/keyBy'

export type Extras<T> = { id: string } & {
  // `false` & `null`: known to be empty
  [K in keyof T]?: T[K] | false | null
}

/**
 * Override the fields of the items with their extras, by ID.
 *
 * The items come from the files of the game, the extras from the websites. The fields of the units just added to the
 * game can be missing or guessed, until the next scrape: an empty value in the extras removes a wrong guess.
 */
export function mergeExtras<T extends { id: string }>(
  items: T[],
  extras: Extras<T>[],
): T[] {
  const extrasById = keyBy(extras, 'id')

  return items.map((item) => {
    const itemExtras = extrasById[item.id]
    if (!itemExtras) return item

    const res: Record<string, unknown> = { ...item }
    Object.entries<unknown>(itemExtras).forEach(([key, value]) => {
      res[key] = value === false || value === null ? undefined : value
    })
    return res as T
  })
}
