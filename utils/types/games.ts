import sortBy from 'lodash-es/sortBy'
import uniq from 'lodash-es/uniq'

// The index of a game is the one used by the game files: it is also the index of
// its icon in "Icon_MiniUnit_Head.png" (status sprite sheet), and sorts the games.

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
export function sortGames(games: number[]) {
  return sortBy(uniq(games.filter((game) => game < GAME_ICONS_COUNT)))
}

// one character per game, to compare lists of games one game after the other
// (lodash compares arrays as "10,3" and "9", which puts 10 before 9)
export function getSortableGames(games: number[]) {
  return String.fromCharCode(...games.map((game) => 'A'.charCodeAt(0) + game))
}
