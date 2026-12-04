// properties of IUnitData
export const COLUMN_NAME = 'name'
export const COLUMN_GENDER = 'gender'
export const COLUMN_HAS_RESPLENDENT = 'has_respl'
export const COLUMN_VERSION = 'version'
export const COLUMN_BOOK = 'book'
export const COLUMN_RELEASE_DATE = 'release_date'
export const COLUMN_REFINE_DATE = 'refine_date'
export const COLUMN_REMIX_DATE = 'remix_date'
export const COLUMN_BST = 'bst'
export const COLUMN_ELEMENT = 'element'
export const COLUMN_MAX_SCORE = 'max_score'
export const COLUMN_ORIGIN = 'origin'
export const COLUMN_ID_INT = 'id_int'
export const COLUMN_THEME = 'theme'
export const COLUMN_MAX_DRAGONFLOWERS = 'max_df'
export const COLUMN_DUEL_SCORE = 'duel_score'
export const COLUMN_CLASH_SCORE = 'clash_score'
export const COLUMN_SKILLS_MAX_SP = 'skills_max_sp'
export const COLUMN_MOVE_TYPE = 'move_type'
export const COLUMN_WEAPON_TYPE = 'weapon_type'

// properties computed in IUnit (not in IUnitData)
export const HYDRATED_WEAPON_COLOR = 'weaponColor'
export const HYDRATED_WEAPON_FAMILY = 'weaponFamily'

// supportive columns: displayed in the units table,
// but not (directly) a property of IUnitData
export const COLUMN_THUMBNAIL = 'thumbnail'
export const COLUMN_AVAILABILITY = 'availability'
export const COLUMN_WEAPON_ICON = 'weapon'
export const COLUMN_MOVE_ICON = 'move'
// export const COLUMN_GENERATION = 'generation'
export const COLUMN_GAME = 'game'
export const COLUMN_STAT_HP = 'HP'
export const COLUMN_STAT_ATK = 'Atk'
export const COLUMN_STAT_SPD = 'Spd'
export const COLUMN_STAT_DEF = 'Def'
export const COLUMN_STAT_RES = 'Res'
// export const COLUMN_ARTIST = 'artist'
// export const COLUMN_VA = 'VA'
export const COLUMN_RATING = 'game8_rating'
export const COLUMN_OWNED = 'owned'

export const COLUMNS_OF_STAT = [
  COLUMN_STAT_HP,
  COLUMN_STAT_ATK,
  COLUMN_STAT_SPD,
  COLUMN_STAT_DEF,
  COLUMN_STAT_RES,
  COLUMN_BST,
]

export const DEFAULT_COLUMNS = [
  COLUMN_AVAILABILITY,
  COLUMN_WEAPON_ICON,
  COLUMN_MOVE_ICON,
  COLUMN_VERSION,
  COLUMN_GAME,
  COLUMN_STAT_HP,
  COLUMN_STAT_ATK,
  COLUMN_STAT_SPD,
  COLUMN_STAT_DEF,
  COLUMN_STAT_RES,
  COLUMN_BST,
]

export const ALL_COLUMNS = [
  COLUMN_THUMBNAIL,
  COLUMN_NAME,
  COLUMN_ORIGIN,
  COLUMN_ID_INT,
  COLUMN_GENDER,
  COLUMN_HAS_RESPLENDENT,
  COLUMN_AVAILABILITY,
  COLUMN_WEAPON_ICON,
  COLUMN_MOVE_ICON,
  COLUMN_VERSION,
  // COLUMN_GENERATION,
  COLUMN_BOOK,
  COLUMN_RELEASE_DATE,
  COLUMN_REFINE_DATE,
  COLUMN_REMIX_DATE,
  COLUMN_GAME,
  COLUMN_STAT_HP,
  COLUMN_STAT_ATK,
  COLUMN_STAT_SPD,
  COLUMN_STAT_DEF,
  COLUMN_STAT_RES,
  COLUMN_BST,
  COLUMN_MAX_DRAGONFLOWERS,
  COLUMN_ELEMENT,
  // COLUMN_ARTIST,
  // COLUMN_VA,
  COLUMN_SKILLS_MAX_SP,
  COLUMN_MAX_SCORE,
  COLUMN_RATING,
  COLUMN_THEME,
  COLUMN_OWNED,
  COLUMN_DUEL_SCORE,
  COLUMN_CLASH_SCORE,
]

export const COLUMNS_IN_FILTERS = [
  COLUMN_NAME,
  COLUMN_ORIGIN,
  COLUMN_ID_INT,
  COLUMN_GENDER,
  COLUMN_HAS_RESPLENDENT,
  COLUMN_AVAILABILITY,
  COLUMN_WEAPON_ICON,
  COLUMN_MOVE_ICON,
  COLUMN_VERSION,
  // COLUMN_GENERATION,
  COLUMN_BOOK,
  COLUMN_RELEASE_DATE,
  COLUMN_REFINE_DATE,
  COLUMN_REMIX_DATE,
  COLUMN_GAME,
  COLUMN_STAT_HP,
  COLUMN_STAT_ATK,
  COLUMN_STAT_SPD,
  COLUMN_STAT_DEF,
  COLUMN_STAT_RES,
  COLUMN_BST,
  COLUMN_MAX_DRAGONFLOWERS,
  COLUMN_ELEMENT,
  // COLUMN_ARTIST,
  // COLUMN_VA,
  COLUMN_SKILLS_MAX_SP,
  COLUMN_MAX_SCORE,
  COLUMN_RATING,
  COLUMN_THEME,
  COLUMN_OWNED,
  COLUMN_DUEL_SCORE,
  COLUMN_CLASH_SCORE,
]

export const COLUMNS_START_ALIGNED = new Set([
  COLUMN_NAME,
  COLUMN_ORIGIN,
  COLUMN_GENDER,
  COLUMN_AVAILABILITY,
  COLUMN_GAME,
  // COLUMN_ARTIST,
  // COLUMN_VA,
  // COLUMN_RATING,
  COLUMN_THEME,
])

export const COLUMNS_WITH_TOOLTIP = new Set([
  COLUMN_MAX_DRAGONFLOWERS,
  COLUMN_OWNED,
])
