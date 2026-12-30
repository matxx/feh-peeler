import sortBy from 'lodash-es/sortBy'
import uniq from 'lodash-es/uniq'

// The index of a game is the one used by the game files: it is also the index of
// its icon in "Icon_MiniUnit_Head.png" (status sprite sheet), and sorts the games.

// TODO: remove once feh-data only has indexes (it used to have these names)
const GAME_ICON_INDEXES: { [key: string]: number | undefined } = {
  'Fire Emblem Heroes': 0,
  'Fire Emblem: Shadow Dragon and the Blade of Light': 1,
  'Fire Emblem: Mystery of the Emblem': 1,
  'Fire Emblem: New Mystery of the Emblem': 1,
  'Fire Emblem Echoes: Shadows of Valentia': 2,
  'Fire Emblem: Genealogy of the Holy War': 3,
  'Fire Emblem: Thracia 776': 4,
  'Fire Emblem: The Binding Blade': 5,
  'Fire Emblem: The Blazing Blade': 6,
  'Fire Emblem: The Sacred Stones': 7,
  'Fire Emblem: Path of Radiance': 8,
  'Fire Emblem: Radiant Dawn': 9,
  'Fire Emblem Awakening': 10,
  'Fire Emblem Fates': 11,
  'Fire Emblem: Three Houses': 12,
  'Fire Emblem Warriors: Three Hopes': 12,
  'Tokyo Mirage Sessions ♯FE Encore': 13,
  'Fire Emblem Engage': 14,
  'Fire Emblem Shadows': 15,
  "Fire Emblem: Fortune's Weave": 16,
}

export const GAME_ICONS_COUNT = 17

// in-game titles, indexed by icon index
export const GAME_ICON_TITLES = [
  'Heroes',
  'Shadow Dragon / (New) Mystery',
  'Echoes',
  'Genealogy of the Holy War',
  'Thracia 776',
  'The Binding Blade',
  'The Blazing Blade',
  'The Sacred Stones',
  'Path of Radiance',
  'Radiant Dawn',
  'Awakening',
  'Fates',
  'Three Houses',
  'Tokyo Mirage Sessions #FE Encore',
  'Engage',
  'Shadows',
  "Fortune's Weave",
]

// icon indexes split in rows for the filters
export const GAME_ICON_INDEXES_FOR_FILTERS = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [16],
]

// indexes of the games with an icon, without duplicates, sorted
// (a game can be in the data before its icon is known here)
export function sortGames(games: (number | string)[]): number[] {
  const indexes = games.map((game) =>
    typeof game === 'number' ? game : GAME_ICON_INDEXES[game],
  )
  return sortBy(
    uniq(
      indexes.filter(
        (index): index is number =>
          index !== undefined && index < GAME_ICONS_COUNT,
      ),
    ),
  )
}
