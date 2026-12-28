import * as arenaTickets from '~/utils/types/arena-tickets'
import * as availability from '~/utils/types/units-availabilities'
import * as elements from '~/utils/types/elements'
import * as grades from '~/utils/types/grades'
import * as skills from '~/utils/types/skills'
import * as skillsColumns from '~/utils/types/skills-columns'
import * as skillsFilters from '~/utils/types/skills-filters'
import * as units from '~/utils/types/units'
import * as unitsColumns from '~/utils/types/units-columns'
import * as bindingWorlds from '~/utils/events/binding-worlds'
import * as obfuscatedKeys from '~/utils/types/obfuscated-keys'
import * as themes from '~/utils/types/themes'
import * as UnitsStats from '~/utils/types/units-stats'
import * as hgs from '~/utils/types/units-heroicGrails'
import * as moves from '~/utils/types/moves'
import * as unitThemes from '~/utils/types/units-themes'

// MONKEY PATCH : https://github.com/nuxt-modules/i18n/issues/3961#issuecomment-5035985161
export default () => ({
  global: {
    NA: 'N/A',
    total: 'Total',

    here: 'here',
    other: 'other',

    headers: {
      settings: 'Settings',
    },
    cta: {
      cancel: 'cancel',
      submit: 'submit',
    },

    inpiredBy: 'Inspired by',
    post: 'post | post | posts',
    video: 'video',

    availability: 'Availability',
    skillName: 'Skill Name',
    unitName: 'Unit Name',

    noSkillIsMatchingYourRequest: 'No skill is matching your request',
    noUnitIsMatchingYourRequest: 'No unit is matching your request',
    nothingIsMatchingYourRequest: 'Nothing is matching your request',
    invalidRegExp: 'Invalid regular expression',

    versionRange: {
      min: 'Min',
      max: 'Max',
      invalid: 'Format: 6 or 6.4',
    },

    useRegexInSearches: 'Use RegExp in searches',
    useTextInSearches: 'Use Text in searches',
    typeAtLeastThreeCharacters: 'Type at least three characters',

    skillsKeywordsShown: "Skills' keywords shown",
    skillsKeywordsHidden: "Skills' keywords hidden",

    warningAboutMobile:
      'This page is hard to use at the moment on mobile, you should try it on a desktop',

    name: 'Name',

    details: 'Details',
    sp: 'SP',
    exclusiveSkill: 'Exclusive Skill',
    all: 'All',

    reset: 'Reset',
    confirmReset: 'Units and skills will be lost, are you sure ?',

    game8: {
      allRatingsAreFrom: 'All ratings are from',
      ratingsMention: `All ratings are from [url={url}][img height="{height}" title="{title}" alt="{alt}"]{imageUrl}[/img][/url]`,
      logo: {
        title: 'Game8',
        alt: 'Logo Game8',
      },
    },

    copiedToClipboard: 'copied to clipboard',
    add: 'add',
    update: 'update',
    download: 'Download',
    upload: 'Upload',
    loadSave: 'Load / Save',

    stats: {
      [UnitsStats.HP]: 'HP',
      [UnitsStats.ATK]: 'Atk',
      [UnitsStats.SPD]: 'Spd',
      [UnitsStats.DEF]: 'Def',
      [UnitsStats.RES]: 'Res',
      [UnitsStats.BST]: 'BST',
    },

    elements: {
      [elements.ELEMENT_FIRE]: 'Fire',
      [elements.ELEMENT_WATER]: 'Water',
      [elements.ELEMENT_WIND]: 'Wind',
      [elements.ELEMENT_EARTH]: 'Earth',
      [elements.ELEMENT_LIGHT]: 'Light',
      [elements.ELEMENT_DARK]: 'Dark',
      [elements.ELEMENT_ASTRA]: 'Astra',
      [elements.ELEMENT_ANIMA]: 'Anima',
    },

    assets: {
      icons: {
        alt: {
          rarity: {
            '1': 'Rarity 1 stars',
            '2': 'Rarity 2 stars',
            '3': 'Rarity 3 stars',
            '4': 'Rarity 4 stars',
            '5': 'Rarity 5 stars',
            '45': 'Rarity 4.5 stars',
          },
          skills: {
            [skills.SKILL_WEAPON]: 'Icon Weapon',
            [skills.SKILL_ASSIST]: 'Icon Assist',
            [skills.SKILL_SPECIAL]: 'Icon Special',
            [skills.SKILL_PASSIVE_A]: 'Icon A Passive',
            [skills.SKILL_PASSIVE_B]: 'Icon B Passive',
            [skills.SKILL_PASSIVE_C]: 'Icon C Passive',
            [skills.SKILL_PASSIVE_S]: 'Icon S Passive',
            [skills.SKILL_PASSIVE_X]: 'Icon X Passive',
            [skills.SKILL_DUO]: 'Icon Duo Skill',
            [skills.SKILL_HARMONIZED]: 'Icon Harmonized Skill',
            [skills.SKILL_EMBLEM]: 'Icon Emblem Skill',
            [skills.SKILL_CAPTAIN]: 'Icon Captain Skill',
          },
          grades: {
            [grades.GRADE_SS]: 'Icon Grade SS',
            [grades.GRADE_S]: 'Icon Grade S',
            [grades.GRADE_A]: 'Icon Grade A',
            [grades.GRADE_B]: 'Icon Grade B',
            [grades.GRADE_C]: 'Icon Grade C',
          },
          dragonflowers: {
            [moves.MOVE_I]: 'Icon dragonflowers red (infantry)',
            [moves.MOVE_A]: 'Icon dragonflowers green (armored)',
            [moves.MOVE_C]: 'Icon dragonflowers yellow (cavalry)',
            [moves.MOVE_F]: 'Icon dragonflowers blue (flying)',
          },
          elements: {
            [elements.ELEMENT_FIRE]: 'Icon Fire',
            [elements.ELEMENT_WATER]: 'Icon Water',
            [elements.ELEMENT_WIND]: 'Icon Wind',
            [elements.ELEMENT_EARTH]: 'Icon Earth',
            [elements.ELEMENT_LIGHT]: 'Icon Light',
            [elements.ELEMENT_DARK]: 'Icon Dark',
            [elements.ELEMENT_ASTRA]: 'Icon Astra',
            [elements.ELEMENT_ANIMA]: 'Icon Anima',
          },
        },
      },
    },

    listSkills: {
      select: 'Copy skill name in filter',
      equip: 'Equip skill',
    },

    warningLocalStorage: {
      isNotAvailable: 'is not available !',
      changesWillNotBeSaved: 'Changes will not be saved.',
      youShouldTryToMakeItAvailableForABetterExperience:
        'You should try to make it available for a better experience.',
    },

    skillDuo: 'Duo Skill',
    skillHarmonized: 'Harmonized Skill',
    skillEmblem: 'Emblem Effect',
  },

  saves: {
    saveAs: 'Save as',
    availableSaves: 'Available Saves',
    load: 'Load',
    update: 'Update',
    delete: 'Delete',
  },

  skillsOwners: {
    labels: {
      name: 'Name',
    },
    order: {
      title: 'Availability order',

      [availability.U_AV_SCORE_GENERIC_POOL_3_4]: '3★ / 4★',
      [availability.U_AV_SCORE_GENERIC_POOL_45]: '4★ SR',
      [availability.U_AV_SCORE_GENERIC_POOL_5]: '5★',
      // [availability.U_AV_SCORE_HEROIC_GRAILS]: 'Heroic Grails',
      [availability.U_AV_SCORE_HEROIC_GRAILS_4]: 'Heroic Grails (4★)',
      [availability.U_AV_SCORE_HEROIC_GRAILS_5]: 'Heroic Grails (5★)',
      // [availability.U_AV_SCORE_LIMITED_DIVINE_CODES]: 'Limited Divine Codes',
      // [availability.U_AV_SCORE_NORMAL_DIVINE_CODES]: 'Divine Codes',
      [availability.U_AV_SCORE_SPECIAL_POOL_4]: '4★ SH',
      [availability.U_AV_SCORE_SPECIAL_POOL_45]: '4★ SHSR',
      [availability.U_AV_SCORE_SPECIAL_POOL_5]: '5★ SH',
      [availability.U_AV_SCORE_LIMITED_HEROES]: '5★ Limited Heroes',

      legends: {
        sh: 'SH: Special Heroes',
        sr: 'SR: Special Rate',
      },
    },
    columns: {
      image: 'Image',
      name: 'Name',
      availability: 'Availability',
      'pre-inheritance': 'Pre inheritance',
    },
    availability: {
      genericSummonPool: 'Generic Summon Pool',
      limitedHeroes: 'Limited Heroes',
      limitedHeroesList:
        'Legendaries, Mythics, Chosen, Emblems, Aided, Attuned, Entwined, Rearmed, Vista',
      specialHeroes: 'Sperial Heroes',

      heroicGrails: 'Heroic Grails',

      divineCode: 'Divine Code',
      part: 'Part',

      limitedDivineCode: 'Limited Divine Code',
    },
    owners: {
      unit: 'Unit',
      availability: 'Availability',
      equippedAt: 'Equipped at',
      unlockAt: 'Unlock at',
    },
  },

  skillsList: {
    labels: {
      filtersCount: 'number of filters',
      highlightedFiltersIndexes: 'indexes of highlighted filters',
      showRestrictions: 'show restrictions',
      showDescriptions: 'show descriptions',
      choice: 'choice {number}',
    },
    tooltips: {
      emptyFilters: 'empty filters',
    },
    tabs: {
      [skills.SKILL_WEAPON]: 'Weapon',
      [skills.SKILL_ASSIST]: 'Assist',
      [skills.SKILL_SPECIAL]: 'Special',
      [skills.SKILL_PASSIVE_A]: 'A Passive',
      [skills.SKILL_PASSIVE_B]: 'B Passive',
      [skills.SKILL_PASSIVE_C]: 'C Passive',
      [skills.SKILL_PASSIVE_S]: 'S Passive',
      [skills.SKILL_PASSIVE_X]: 'X Passive',
    },
    columns: {
      actions: '',

      name: 'Name',
      image: 'Image',
      title: 'Title',
      // game8_id: 'Game8 ID',
      game8_grade: 'Grade',
      game8_rating: 'Rating',
      restrictions: 'Restrictions',
      kind: 'Type',
      description: 'Description',
      how_to_obtain: 'How to obtain',
      sp: 'SP',
      recommended_boon: 'Recommended (no merge) Boon',
      recommended_bane: 'Recommended (no merge) Bane',
      recommended_plus10: 'Recommended (+10) Boon',
    },
  },

  trackers: {
    dsh: {
      explanation:
        'Special Heroes released within the last year that have not appeared on a Double Special Heroes banner yet, grouped by their original release banner (1 column = 1 banner)',
    },
  },

  hallOfForms: {
    resources: {
      usefullResources: 'Usefull resources',
      line1:
        'You should check out those two youtube channels when a Hall Of Forms is on the horizon :',
      line2:
        'They generally post really well made videos about it, with tons of usefull information and recommended builds.',
      line3: 'You can also check',
      line4:
        'They generally publish beautiful and helpful infographics on Hall Of Forms.',
    },
    showSP: 'show SPs',
    showDescriptions: 'show descriptions',
    linkTo: 'Link to',
    selectUnit: 'Select unit',
  },

  bindingWorlds: {
    showAll: 'Show All',

    addUnit: 'Add Unit',
    totalSP: 'Total SP',
    game8Rating: 'Game8 rating',

    confirmUnitDeletion: 'Unit will be removed, are you sure ?',

    labels: {
      enclosureLevel: 'Enclosure Level',
      hidingReason: 'Reason for hiding',
      rating: 'Your Rating',
      notes: 'Notes',

      boon: 'Boon',
      boonAscended: 'Ascended Boon',
      bane: 'Bane',
    },

    hidingReasons: {
      [bindingWorlds.HIDING_REASON_GENERIC_SUMMON]: 'Generic Summon',
      [bindingWorlds.HIDING_REASON_TEMPEST_TRIALS]: 'Tempest Trials',
      [bindingWorlds.HIDING_REASON_GRAND_HERO_BATTLE]: 'Grand Hero Battle',
      [bindingWorlds.HIDING_REASON_BAD_UNIT]: 'Bad Unit',
      [bindingWorlds.HIDING_REASON_GOT_IT]: 'Already Got It',
      [bindingWorlds.HIDING_REASON_DUPLICATE]: 'Duplicate',
      [bindingWorlds.HIDING_REASON_NO_SKILL_X]: 'No Skill X',
      [bindingWorlds.HIDING_REASON_BAD_SKILL]: 'Bad Skill(s)',
      [bindingWorlds.HIDING_REASON_MALE]: 'Male',
      [bindingWorlds.HIDING_REASON_FEMALE]: 'Female',
      [bindingWorlds.HIDING_REASON_NOT_CUTE_ENOUGH]: 'Not Cute Enough',
      [bindingWorlds.HIDING_REASON_NOT_GOOD_ENOUGH]: 'Not Good Enough',
      [bindingWorlds.HIDING_REASON_NOT_REDEEMABLE]: 'Not Redeemable',
    },
  },

  scores: {
    headers: {
      sort: 'Order',
      filters: 'Filters',
      groupBy: 'Group by',
      score: 'Score',
      units: 'Units',
    },
  },

  home: {
    subheader: {
      devOnly: 'Dev only',
      databases: 'Databases',
      tools: 'Tools',
      events: 'Events',
      trackers: 'Trackers',
      misc: 'Misc',
    },
    title: {
      index: 'Home',
      'dev-sprite-sheets': 'Sprite Sheets',
      'dev-sprite-sheets-nested': 'Sprite Sheet (Nested)',
      'dev-skills-tree': 'Skills Tree',
      'dev-unit-stats': 'Unit Stats (any level)',

      units: 'Units',
      'units-maximum-scores': 'Units By Max Scores',
      'units-grouped-by-stat': 'Units Grouped By Stat',
      'score-calc': 'Score Calculator',
      'catalog-of-heroes': 'Catalog of Heroes',
      'arena-tickets': 'Arena Tickets',
      'battle-simulator': 'Battle Simulator',

      skills: 'Skills',
      'skills-lists': 'Skills Ratings',

      'events-hall-of-forms': 'Hall of Forms',
      'events-binding-worlds': 'Binding Worlds',

      'trackers-dsh': 'Double Special Heroes',

      'misc-glossary': 'Glossary',
      'misc-stats-evolution': 'Evolution of stats',
    },
    subtitle: {
      units: 'compare/filter/sort units',
      'units-maximum-scores': '(for arena and other modes)',
      'units-grouped-by-stat': 'compare/filter/sort units once grouped',
      'score-calc': '(for arena and other modes)',
      'catalog-of-heroes': 'check which heroes you are missing',
      'arena-tickets':
        'odds of getting the skills/units you want\nin 4★ SR / 4★ SHSR pools',

      'battle-simulator': 'choose a map, make a team and play the turns',

      skills: 'compare/filter/sort skills',
      'skills-lists': 'compare skills ratings, restrictions, effects',

      'events-hall-of-forms': 'keep track of your progress',
      'events-binding-worlds': 'compare units you can redeem',

      'trackers-dsh': 'units not yet re-featured',

      'misc-stats-evolution': 'over the years',
    },
    misc: {
      allDataFrom: '* All data comes from {link}.',
      fandom: 'Fandom',
      allRatingsFrom: '* All ratings comes from {link}.',
      game8: 'Game8',
      lastUnit: '* Last unit',
    },
  },

  layout: {
    header: {
      theme: {
        [themes.DEVICE]: 'Use device theme',
        [themes.DARK]: 'Dark theme',
        [themes.LIGHT]: 'Light theme',
      },
    },
    drawer: {
      subheader: {
        parameters: 'Parameters',
        misc: 'Misc',
      },
      header: {
        cookieManagement: 'Cookie management',
        discord: 'Discord',
        sourceCode: 'Source code',
      },
    },
  },

  unitsFodder: {
    chooseTheOrderOfTheBridgeFodderConsidered:
      'Choose the order of the bridge fodder considered',
    numberOfSlotsRequiredToInherit: 'Number of slots required to inherit',
    skillKind: 'Skill kind',
    skillName: 'Skill name',
    availability: 'Availability',
    preInheritance: 'Pre-Inheritance',
    canUse: 'Can use',
    totals: 'Totals',
    notCountedInTotals: 'Not counted in totals',
    reasonSpecialNotFiveStarLocked: 'this special is not 5★ locked',
    reasonAssistNotFiveStarLocked: 'this assist is not 5★ locked',
    reasonMultipleSkillsInSameSlot:
      'for skills in the same slot, only the skill released the latest is used',
    allSkillsCanBeInheritedInOneGo: 'All skills can be inherited in one go',
    notAllSkillsCanBeInheritedInOneGo:
      'Not all skills can be inherited in one go',
    usingBridgeFodderFrom: 'Using bridge fodder from',
    availabilities: {
      [obfuscatedKeys.AV_GENERIC_POOL_34]: '3★/4★ Generic Summon Pool',
      // [obfuscatedKeys.AV_HEROIC_GRAILS]: 'Heroic Grails',
      [obfuscatedKeys.AV_HEROIC_GRAILS_4]: 'Heroic Grails (4★)',
      [obfuscatedKeys.AV_HEROIC_GRAILS_5]: 'Heroic Grails (5★)',
      [obfuscatedKeys.AV_DIVINE_CODES]: 'Divine Codes',
      [obfuscatedKeys.AV_SPECIAL_POOL_4]: '4★ Sperial Heroes',
      [obfuscatedKeys.AV_GENERIC_POOL_45]: '4★ SR Generic Summon Pool',
      [obfuscatedKeys.AV_SPECIAL_POOL_45]: '4★ SHSR',
    },
  },

  bannersTimeline: {
    noBannersAssociated: 'No associated banners',
    today: 'Today',
    endsIn: 'Ends {relative}',
    ended: 'Ended {relative}',
    duration: 'for {n} day | for {n} days',
    showOlder: 'Show older banners ({n} hidden)',
    status: {
      ongoing: 'Ongoing',
      upcoming: 'Upcoming',
    },
  },

  units: {
    groupBy: {
      empty: 'None',
      datePeriodsLabel: 'By',
      datePeriods: {
        year: 'Year',
        month: 'Month',
        day: 'Day',
      },
      sortTooltip: 'Click to reverse the order of groups',
      fields: {
        [unitsColumns.COLUMN_NAME]: 'Name',
        [unitsColumns.COLUMN_BST]: 'BST',
        [unitsColumns.COLUMN_DUEL_SCORE]: 'Duel Score',
        [unitsColumns.COLUMN_CLASH_SCORE]: 'Clash Score',
        [unitsColumns.COLUMN_SKILLS_MAX_SP]: 'Skills Max SP',
        [unitsColumns.COLUMN_MAX_SCORE]: 'Max Score',
        [unitsColumns.COLUMN_MAX_DRAGONFLOWERS]: 'Max Dragonflowers',
        [unitsColumns.COLUMN_BOOK]: 'Book',
        [unitsColumns.COLUMN_VERSION]: 'Version',
        [unitsColumns.COLUMN_ORIGIN]: 'Origin',
        [unitsColumns.COLUMN_GENDER]: 'Gender',
        [unitsColumns.COLUMN_MOVE_TYPE]: 'Move Type',
        [unitsColumns.COLUMN_WEAPON_TYPE]: 'Weapon Type',
        [unitsColumns.HYDRATED_WEAPON_COLOR]: 'Weapon Color',
        [unitsColumns.HYDRATED_WEAPON_FAMILY]: 'Weapon Family',
        [unitsColumns.COLUMN_ELEMENT]: 'Element',
        [unitsColumns.COLUMN_THEME]: 'Theme',
        [unitsColumns.COLUMN_RELEASE_DATE]: 'Release Date',
        [unitsColumns.COLUMN_REFINE_DATE]: 'Refine Date',
        [unitsColumns.COLUMN_REMIX_DATE]: 'Remix Date',
      },
    },
    index: {
      columnsDisplayed: 'Displayed columns',
      resetSorting: 'Reset sorting',
      statsDisplayedAre5starLevel40plus0:
        'Stats displayed correspond to the 5★ at level 40+0',
      headers: {
        [unitsColumns.COLUMN_THUMBNAIL]: 'Thumbnail',
        [unitsColumns.COLUMN_NAME]: 'Name',
        [unitsColumns.COLUMN_GENDER]: 'Gender',
        [unitsColumns.COLUMN_HAS_RESPLENDENT]: 'Resplendent',
        [unitsColumns.COLUMN_AVAILABILITY]: 'Availability',
        [unitsColumns.COLUMN_WEAPON_ICON]: 'Weapon',
        [unitsColumns.COLUMN_MOVE_ICON]: 'Move',
        [unitsColumns.COLUMN_VERSION]: 'Version',
        // [unitsColumns.COLUMN_GENERATION]: 'Generation',
        [unitsColumns.COLUMN_BOOK]: 'Book',
        [unitsColumns.COLUMN_RELEASE_DATE]: 'Release Date',
        [unitsColumns.COLUMN_REFINE_DATE]: 'Refine Date',
        [unitsColumns.COLUMN_REMIX_DATE]: 'Remix Date',
        [unitsColumns.COLUMN_GAME]: 'Game',
        [unitsColumns.COLUMN_STAT_HP]: 'HP',
        [unitsColumns.COLUMN_STAT_ATK]: 'Atk',
        [unitsColumns.COLUMN_STAT_SPD]: 'Spd',
        [unitsColumns.COLUMN_STAT_DEF]: 'Def',
        [unitsColumns.COLUMN_STAT_RES]: 'Res',
        [unitsColumns.COLUMN_BST]: 'BST',
        [unitsColumns.COLUMN_MAX_DRAGONFLOWERS]: 'Max DF',
        [unitsColumns.COLUMN_ELEMENT]: 'Element',
        // [unitsColumns.COLUMN_ARTIST]: 'Artist',
        // [unitsColumns.COLUMN_VA]: 'VA',
        [unitsColumns.COLUMN_RATING]: 'Rating',
        [unitsColumns.COLUMN_ORIGIN]: 'Origin',
        [unitsColumns.COLUMN_ID_INT]: 'ID',
        [unitsColumns.COLUMN_SKILLS_MAX_SP]: 'Skills Max SP',
        [unitsColumns.COLUMN_MAX_SCORE]: 'Max Score',
        [unitsColumns.COLUMN_THEME]: 'Theme',
        [unitsColumns.COLUMN_OWNED]: 'Owned',
        [unitsColumns.COLUMN_DUEL_SCORE]: 'Duel Score',
        [unitsColumns.COLUMN_CLASH_SCORE]: 'Clash Score',
      },
      tooltips: {
        [unitsColumns.COLUMN_MAX_DRAGONFLOWERS]: 'Max dragonflowers',
        [unitsColumns.COLUMN_OWNED]:
          'Based on the heroes you marked as owned on the "Catalog of Heroes" page',
      },
    },
    show: {
      tabs: {
        [units.TAB_BASE_KIT]: 'Base Kit',
        [units.TAB_ARTS]: 'Arts',
        [units.TAB_STATS]: 'Stats',
        [units.TAB_SKILLS]: 'All Skills',
        [units.TAB_FODDER]: 'Fodder',
        [units.TAB_FODDER_VALUE]: 'Fodder Value',
        [units.TAB_BANNERS]: 'Banners',
      },
      tooltips: {
        [units.TAB_FODDER]: 'Can I inherit all skills in one go ?',
        [units.TAB_FODDER_VALUE]:
          'Are all skills present in generic summon pool ?',
      },
      stats: {
        headers: {
          stat: 'Stat',
          rank: 'Rank',
          unit: 'Unit',
          max: 'Max',
          total: 'Total',
          bst: 'BST',
        },
      },
      arts: {
        classicArts: 'Classic Arts',
        resplendentArts: 'Resplendent Arts',
      },
    },
    filters: {
      resetFilters: 'Reset filters',
      openFilters: 'Open filters',
      headers: {
        game: 'Game',
        stats: 'Stats',
        version: 'Version',
      },
      buttons: {
        isGHB: 'GHB',
        isTT: 'TT',
        isBrave: 'CYL',
        isOwned: 'Owned',
        hasRefine: 'Refined',
        hasRemix: 'Remixed',
      },
      selects: {
        books: 'Books',
        themes: 'Themes',
        games: 'Games',
        genders: 'Genders',
      },
      tooltips: {
        isGHB: 'Grand Hero Battle',
        isTT: 'Tempest Trial',
        isBrave: 'Choose Your Legend',
        isOwned:
          'Based on the heroes you marked as owned on the "Catalog of Heroes" page',
      },
    },
    themes: {
      [unitThemes.THEME_NEW_YEAR]: 'New Year',
      [unitThemes.THEME_DESERT]: 'Desert',
      [unitThemes.THEME_DOD]: 'Day of Devotion (Valentine)',
      [unitThemes.THEME_SPRING]: 'Spring',
      [unitThemes.THEME_KIDS]: 'Kids',
      [unitThemes.THEME_WEDDING]: 'Wedding',
      [unitThemes.THEME_SUMMER]: 'Summer',
      [unitThemes.THEME_HALLOWEEN]: 'Halloween',
      [unitThemes.THEME_NINJAS]: 'Ninjas',
      [unitThemes.THEME_WINTER]: 'Winter',
      [unitThemes.THEME_DANCE]: 'Dance',
      [unitThemes.THEME_HOSHIDAN_SUMMER]: 'Hoshidan Summer',
      [unitThemes.THEME_HOSTILE_SPRING]: 'Hostile Spring',
      [unitThemes.THEME_PICNIC]: 'Picnic',
      [unitThemes.THEME_PIRATES]: 'Pirates',
      [unitThemes.THEME_TEA]: 'Tea',
      [unitThemes.THEME_THIEVES]: 'Thieves',
      [unitThemes.THEME_S12]: 'S12',
      [unitThemes.THEME_NATIONS]: 'Nations',
      [unitThemes.THEME_CHEERLEADERS]: 'Cheerleaders',
      [unitThemes.THEME_ILIA]: 'Ilia',
    },
  },

  skills: {
    index: {
      columnsDisplayed: 'Displayed columns',
      resetSorting: 'Reset sorting',
      headers: {
        [skillsColumns.COLUMN_THUMBNAIL]: 'Thumbnail',
        [skillsColumns.COLUMN_NAME]: 'Name',
        [skillsColumns.COLUMN_SLOT]: 'Slot',
        [skillsColumns.COLUMN_PRF]: 'PRF ?',
        [skillsColumns.COLUMN_SP]: 'SP',
        [skillsColumns.COLUMN_CD]: 'CD',
        [skillsColumns.COLUMN_TIER]: 'Tier',
        [skillsColumns.COLUMN_MIGHT]: 'Might',
        [skillsColumns.COLUMN_RANGE]: 'Range',
        [skillsColumns.COLUMN_EFFECTIVENESS]: 'Effectiveness',
        [skillsColumns.COLUMN_RATING]: 'Rating',
        [skillsColumns.COLUMN_GRADE]: 'Grade',
        [skillsColumns.COLUMN_DESCRIPTION]: 'Description',
        [skillsColumns.COLUMN_RESTRICTIONS]: 'Can use',
        [skillsColumns.COLUMN_OWNERS]: 'Owners',
        [skillsColumns.COLUMN_AVAILABILITY]: 'Availability',
        [skillsColumns.COLUMN_PRE_INHERITANCE]: 'PreInheritance',
        [skillsColumns.COLUMN_MAX]: 'MAX ?',
        [skillsColumns.COLUMN_RELEASE_DATE]: 'Release Date',
        [skillsColumns.COLUMN_VERSION]: 'Version',
      },
    },
    show: {
      tabs: {
        [skills.TAB_DETAILS]: 'Details',
        [skills.TAB_OWNERS]: 'Owners',
        [skills.TAB_DOWNGRADES]: 'Downgrades',
        [skills.TAB_UPGRADES]: 'Upgrades',
        [skills.TAB_BANNERS]: 'Banners',
      },
      tier: 'Tier',
      cd: 'CD',
      might: 'Might',
      range: 'Range',
      effectiveness: 'Effectiveness',
      eff: 'Eff',
      sp: 'SP',
      canUse: 'Can use',
      prf: 'PRF',
      refine: 'Refine',
      remix: 'Remix',
      effect: 'Effect',
      owners: {
        sortByAvailability: 'Owners sorted by Availability',
        sortByName: 'Owners sorted by Name',
      },
    },
    filters: {
      skillName: 'Skill name',
      skillDescription: 'Skill description',
      resetFilters: 'Reset filters',
      isPrf: 'PRF ?',
      isMax: 'MAX ?',
      hasRefine: 'Refined',
      headers: {
        type: 'Type',
        whoCanInheritOrEquip: 'Who can inherit/equip ?',
        stats: 'Stats',
        availability: 'Availability',
        preInheritance: 'Pre-Inheritance',
        version: 'Version',
      },
      canUseMode: {
        title: 'Filter mode',
        moveTypes: 'Move types',
        weaponTypes: 'Weapon types',
        union: 'Union',
        intersection: 'Intersection',
        examplePrefix: 'displays skills usable by',
        or: 'or',
        and: 'and',
        weaponsTable: 'Weapons table',
        simplified: 'Simplified',
        complete: 'Complete',
        weaponsTableHint:
          'The simplified table groups some weapon types by class. It cannot find skills that allow or exclude only some colors of a class (feud, weapon triangle, impetus skills, …). Use the complete table for those. Switching tables clears the weapon selection.',
      },
      stats: {
        [skillsFilters.TIER]: 'Tier',
        [skillsFilters.SP]: 'SP',
        [skillsFilters.CD]: 'CD',
        [skillsFilters.MIGHT]: 'Might',
        [skillsFilters.RANGE]: 'Range',
      },
      hof: {
        abbr: 'HoF',
        name: 'Hall of Forms',
        tooltip: 'filters skills based on version and SP thresholds',
        tooltipVersion: 'skills up to v{version} are available',
        title: {
          [skillsFilters.HOF_13_20]: 'Chambers 13 to 20',
          [skillsFilters.HOF_21_24]: 'Chambers 21 to 24',
          [skillsFilters.HOF_25]: 'Chamber 25',
        },
        prepend: {
          [skillsFilters.HOF_DISABLED]: '0',
          [skillsFilters.HOF_13_20]: '13',
          [skillsFilters.HOF_21_24]: '21',
          [skillsFilters.HOF_25]: '25',
        },
      },
    },
  },

  catalogOfHeroes: {
    confirmReset: 'Owned units will be lost, are you sure ?',
    headers: {
      catalog: 'Catalog Of Heroes (click on heroes you own)',
      recap: 'Heroes',
      banners: 'Banners',
      customBanner: 'Custom Banner',
      heroicGrailsShop: 'Heroic Grails Shop',
    },
    order: {
      [hgs.SORT_BY_NEWEST]: 'Newest',
      [hgs.SORT_BY_ADDED]: 'Added',
      [hgs.SORT_BY_ORIGIN]: 'Origin',
      [hgs.SORT_BY_TYPE]: 'Type',
      [hgs.SORT_BY_WEAPON_TYPE]: 'Weapon Type',
      [hgs.SORT_BY_MOVE_TYPE]: 'Move Type',
    },
    other: 'Askr Trio & New Heroes not yet in generic summon pool',
    tipForNewPlayers: {
      title: 'Tip for new players :',
      text: 'Units that you have never seen in a fight appear with a question mark at the end of your catalog. If you have a lot of them, it is almost impossible to use this page. First, try to clear up all your story missions and all paralogues (normal difficulty is enough). You should then have unlocked most of the units as shadows in your catalog. You can now work out which units you have never seen and where to find them.',
    },
  },

  battleSimulator: {
    confirmReset: 'Your teams and your map will be lost, are you sure ?',
    noData: 'The data needed for the battles could not be loaded.',
    start: 'Start the battle',
    edit: 'Edit teams & map',
    undo: 'Undo',
    endPhase: 'End phase',

    addUnit: 'Add a hero',
    remove: 'Remove',
    skills: 'Build & skills',
    rarityAndLevel: '{rarity}★ Lv. {level}',
    build: {
      rarity: 'Rarity',
      level: 'Level',
      merges: 'Merges',
      dragonflowers: 'Dragonflowers',
      traits: 'Boon & bane',
      neutral: 'Neutral',
      ascended: 'Ascended boon',
      support: 'Support rank',
      blessing: 'Blessing',
      vignettes: 'Vignettes',
      essence: "Aide's Essence",
      resplendent: 'Resplendent',
      engage: 'Engaged with',
      engageMerges: 'Emblem merges',
      bouquet: 'Bouquet',
      chosenBy: 'Chosen by',
      chosenMerges: 'Chosen merges',
    },
    partner: 'Support partner',
    partnerRank: 'Partner rank',
    seasons: 'Seasons',
    arena: 'Arena',
    placeUnits: 'Place units',
    mode: 'Mode',
    modes: {
      standard: 'Standard',
      aether_raids: 'Aether Raids',
      rival_domains: 'Rival Domains',
    },
    turnLimit: 'Limit: {n} turns',
    winner: {
      player: 'The player has won',
      enemy: 'The enemy has won',
    },
    reserve: {
      label: 'In reserve',
      turn: 'Comes on turn {turn}',
      state: {
        standard: 'In reserve: not in this battle',
        aether_raids: 'In reserve: comes on the Calling Circle',
        rival_domains: 'In reserve: comes when an ally is defeated',
      },
      help: {
        standard: 'Keep this hero out of the battle, or put it on the map',
        aether_raids:
          'Make this hero come on the Calling Circle on turn 3, or put it on the map',
        rival_domains:
          'Keep this hero in the brigade until an ally is defeated, or put it on the map',
      },
    },
    tooManyReserves:
      'Only one hero of each team comes on the Calling Circle: these heroes stay out of the battle: {names}',
    raid: {
      chaos: 'Chaos season',
      sides: {
        offense: 'Player (O)',
        defense: 'Enemy (D)',
      },
      structure: 'Structure',
      structureOrTrap: 'Structure or trap',
      level: 'Level',
      placed: '{name} Lv. {level}',
      decoy: 'False trap',
      needsPlain:
        'Structures and traps need a plain. Edit the map to change its terrain.',
      traps: {
        Bolt: 'Bolt Trap',
        Heavy: 'Heavy Trap',
        Hex: 'Hex Trap',
      },
      falseTraps: {
        Bolt: 'False Bolt Trap',
        Heavy: 'False Heavy Trap',
        Hex: 'False Hex Trap',
      },
    },
    customMap: 'Custom map',
    editMap: 'Edit the map',
    gameMaps: {
      load: 'Load game maps',
      group: 'Type of map',
      groups: {
        story: 'Story',
        paralogues: 'Paralogues',
        xenologues: 'Xenologues',
        basics: 'Tactics Drills: Basics',
        skill_studies: 'Tactics Drills: Skill Studies',
        grandmaster: 'Tactics Drills: Grandmaster',
        legendary: 'Legendary Hero Battles',
        bound: 'Grand & Bound Hero Battles',
        events: 'Events',
        aether_raids: 'Aether Raids',
        rival_domains: 'Rival Domains',
      },
      book: 'Book',
      bookNumber: 'Book {n}',
      chapter: 'Chapter',
      map: 'Map',
      difficulty: 'Difficulty',
      confirm:
        'This map comes with its own units, which replace yours. Are you sure ?',
      turns: 'Win in {n} turns or fewer.',
      defend: 'Survive for {n} turns.',
      leftOut:
        '{n} unit(s) of this map are not in the battle: they come on a condition which is not simulated, or they are too recent.',
      unit: 'The stats and the skills are those of the map:',
    },
    noFreeSpace: 'There is no free space for this hero on the map.',
    misplaced: 'These heroes cannot stand on their space: {names}',
    width: 'Width',
    height: 'Height',

    help: {
      place: 'Select a hero, then click the space where it should start.',
      raidMap:
        'Select a hero, then click the space where it should start. Click a structure or a trap to move it.',
      move: 'Click the space where it should go.',
      paint: 'Click the spaces to change their terrain.',
      build:
        'Click a space to put the structure or the trap there. Paint a terrain over it to remove it.',
      raid: 'The player attacks, the enemy defends.',
      domains:
        'Place the fortresses and the camps with the terrains. The heroes in reserve need the fortress of their team.',
      play: 'Click a hero to see where it can go. Click a foe to see what it threatens.',
      seasons:
        'Legendary and Mythic Heroes of these elements raise the stats of their blessed allies.',
      arena:
        'In season, a Chosen Hero boosts the hero of the player it has chosen when it has weapon-triangle advantage, and also gives its blessing.',
      canto:
        'Canto: choose a space, or stay here. An ally shown as a target can be helped instead.',
      cadenza: 'Cadenza: choose a foe to attack again, or end Cadenza.',
      style:
        'The Style is only used with a target. Click its button again to cancel it.',
    },

    teams: {
      player: 'Player',
      enemy: 'Enemy',
    },
    kits: {
      weapon: { label: 'Weapon', help: 'Only its PRF weapon' },
      prfs: { label: 'PRFs', help: 'All its PRF skills' },
      base: { label: 'Base', help: 'The skills it comes with' },
    },
    stats: {
      hp: 'HP',
      atk: 'Atk',
      spd: 'Spd',
      def: 'Def',
      res: 'Res',
    },
    terrains: {
      plain: 'Plain',
      forest: 'Forest',
      trench: 'Trench',
      mountain: 'Mountain',
      water: 'Water',
      wall: 'Wall',
      breakable: 'Breakable (1 hit)',
      breakable_2: 'Breakable (2 hits)',
      defensive: 'Defensive',
      defensive_forest: 'Defensive forest',
      defensive_trench: 'Defensive trench',
      player_fortress: 'Fortress (player)',
      enemy_fortress: 'Fortress (enemy)',
      player_camp: 'Camp (player)',
      enemy_camp: 'Camp (enemy)',
    },
    vein: 'Divine Vein ({name})',
    cooldown: 'Special',
    acted: 'Has acted',

    actions: {
      attack: 'Attack {name}',
      assist: 'Help {name}',
      break: 'Break',
      move: 'Move here',
      wait: 'Wait',
      stay: 'Stay here',
      endCadenza: 'End Cadenza',
    },
    forecast: {
      effective: 'Effective',
      potent: 'Potent Follow {n}%',
      cooldown: 'Special {before} → {after}',
      savior: '{name} takes the place of {ally} (Savior)',
      splash: 'The Special also hits:',
      cancelled: 'The attack will not take place: {reason}',
      incomplete: 'This result may be wrong: {n} effect(s) not simulated',
    },
    missingEffects: {
      combat: 'Combat may be wrong ({n})',
      others: '{n} map effect(s) not simulated',
      combatHelp:
        'These parts of the skills are not simulated. The result of a combat may be different in the game:',
      othersHelp:
        'These parts act outside of combat (movement, start of turn...). They are not simulated:',
    },

    log: {
      title: 'History',
      phase: {
        player: 'Turn {turn} - player phase',
        enemy: 'Turn {turn} - enemy phase',
      },
      reinforcement: '{name} arrives in {at}',
      moved: '{name} moves from {from} to {to}',
      savior: '{name} takes the place of {ally} (Savior)',
      combat: '{attacker} ({attackerHp} HP) attacks {foe} ({foeHp} HP)',
      stats: {
        bonus: '{name} gets {stats}',
        penalty: '{name} gets {stats}',
        great_talent: '{name} gets {stats} (Great Talent)',
      },
      status: '{name} gets {status}',
      hpChanged: '{name}: {from} → {to} HP',
      cooldownChanged: '{name}: Special {from} → {to}',
      cleansed: '{name} loses penalties',
      transformed: '{name} transforms',
      reverted: '{name} reverts',
      canto: '{name} can move again (Canto)',
      cadenza: '{name} can attack again (Cadenza)',
      assist: '{name} helps {target}',
      duo: '{name} calls on their partner',
      style: '{name} uses {style}',
      duoReady: '{name} can call on their partner again',
      stripped: '{name} loses bonuses',
      actionEnded: "{name}'s action ends",
      anotherAction: '{name} can act again',
      attackCancelled: "{name}'s attack on {target} is cancelled",
      broken: '{by} hits the structure in {at}',
      structureDestroyed: '{structure} in {at} is destroyed',
      trap: {
        triggered: '{name} triggers {trap} in {at}',
        resisted: '{name} has too much HP for {trap} in {at}',
        disarmed: '{name} disarms {trap} in {at}',
        decoy: '{trap} in {at} was a decoy',
      },
      baseHit: {
        fortress: '{by} hits the fortress in {at}: {hp} hit(s) left',
        camp: '{by} hits the camp in {at}: {hp} hit(s) left',
        captured: '{by} captures the camp in {at}',
        destroyed: '{by} destroys the fortress in {at}',
      },
      vein: '{by} applies Divine Vein ({vein}) on {n} space(s)',
      veinBroken: '{by} destroys Divine Vein ({vein}) in {at}',
      defeated: '{name} is defeated',
    },
  },

  arenaTickets: {
    confirmReset: 'Your wishlists will be lost, are you sure ?',
    modes: {
      [arenaTickets.MODE_SKILLS]: 'Skills wishlist',
      [arenaTickets.MODE_UNITS]: 'Units wishlist',
    },
    pools: {
      [availability.U_AV_GENERIC_POOL_45]: '4★ SR pool',
      [availability.U_AV_SPECIAL_POOL_45]: '4★ SHSR pool',
    },
    modeSwitch: 'Use units wishlist instead of skills wishlist',
    addSkill: 'Add a skill to your wishlist',
    addUnit: 'Add a hero to your wishlist',
    wishlist: 'Wishlist',
    chance: 'Chance',
  },

  misc: {
    glossary: {
      tabs: {
        unitsNames: "Units' Names",
        skillsKeywords: "Skills' Keywords",
      },
      unitsNames: {
        description:
          'The same character can have multiple titles in game and can be difficult to remember. So the FEH commmunity uses abbreviated names to refer to them.',

        exampleHeader: 'Examples:',
        exampleWithPrefix:
          'B!Lucina : the prefix "B" means "Brave" (check below the list of prefixes)',
        exampleWithSuffix:
          'Corrin(M) : the suffix "M" means "Male" (check below the list of suffixes)',

        prefix: {
          header: 'Prefixes',
          introduction:
            'Here is the list of prefixes used on this website (generally the lower case letters are omitted by the community)',
          headers: {
            byTrait: 'By trait',
            byTheme: 'By theme',
            other: 'Other',
          },
          byTheme: {
            NY: 'New Year (banners at the beginning of the year)',
            HSp: 'Hostile/Hot Spring (january 2019 & august 2026)',
            De: 'Desert (banners in january from 2021 to 2025) (names on game8 : Plegian, Hatari, Sage, Nabata, Jehanna)',
            I: 'Ilia (january 2026)',
            V: 'Valentine (can also be called "DoD", Day of Devotion) (banners in february)',
            Sp: 'Spring (banners in march)',
            Y: 'Young (banners in april)',
            Pic: 'Picnic (april 2019)',
            Gr: 'Groom (males in wedding banners) (banners in mai)',
            Br: 'Bride (females in wedding banners) (banners in mai)',
            // We: 'Wedding (non binary in wedding banners) (banners in mai)',
            Su: 'Summer (banners in june & july)',
            Che: 'Cheerleaders (banner in july 2026)',
            HSu: 'Hoshidan Summer (august 2018 & 2024)',
            P: 'Pirate (august 2020 & 2021)',
            Th: 'Thieves (august 2022)',
            T: 'Tea (august 2023 & 2025)',
            Da: 'Dance (september 2017, 2019 & 2020 ; only composed of refreshers) (names on game8 : Performing, Soiree, Masquerade)',
            S12: 'Scions of Twelve (september 2021)',
            FT: 'Fire Tribe (september 2022)',
            WT: 'Wind Tribe (september 2023)',
            IT: 'Ice Tribe (september 2024)',
            Fe: 'Ferox (also called Arena or Gladiator) (september 2025)',
            Sa: 'Sacae (september 2026)',
            H: 'Halloween (banners in october)',
            N: 'Ninja (banners in november)',
            W: 'Winter (banners in december)',
          },
          byTrait: {
            Ai: 'Aided',
            As: 'Ascended',
            At: 'Attuned',
            E: 'Emblem',
            Et: 'Entwined',
            R: 'Rearmed',
            Vi: 'Vista',
            F: 'Fallen',
            C: 'Chosen',
            L: 'Legendary',
            M: 'Mythic',
            D: 'Duo',
            H: 'Harmonized',
          },
          other: {
            '35': '35th anniversary (only used for 35!Marth, a new duo Marth released for the 35th anniversary of the Fire Emblem franchise)',
            B: 'Brave (heroes chosen by the community in the CYL events)',
            Ad: 'Adrift (name of Paralogue 27)',
          },
        },
        suffix: {
          header: 'Suffixes',
          introduction: 'Here is the list of suffixes used on this website.',

          other: {
            M: 'Male',
            F: 'Female',

            A: 'Adult',
            Y: 'Young',

            D: 'Defense',

            SoV: 'Shadow of Valentia (refers to the Fire Emblem game released in 2017)',
            'FE{N}': "Refers to the {'{N}'}-th Fire Emblem game",
          },

          listOfFEGames: 'The list of Fire Emblem games be found {link}.',
          asPrefix:
            'The suffix can also be used as prefix by the community (ex: F!F!Corrin ; meaning Fallen Female Corrin)',
        },
      },
      skillsKeywords: {
        note: 'NB : a same keyword can appear multiple times, it is generally due to a little difference in the wording across different skills (a problem coming from the game).',
        headers: {
          name: 'Name',
          text: 'Text',
        },
      },
    },

    stats: {
      considerUnits: 'Consider units',
      consideredUnits: {
        [UnitsStats.UNITS_RELEASED_UP_TO_THAT_MONTH]:
          'released up to that month',
        [UnitsStats.UNITS_RELEASED_ONLY_THAT_MONTH]: 'released only that month',
      },

      operator: 'Operator',
      operators: {
        [UnitsStats.OPERATOR_AVERAGE]: 'average',
        [UnitsStats.OPERATOR_MEDIAN]: 'median',
        [UnitsStats.OPERATOR_MIN]: 'min',
        [UnitsStats.OPERATOR_MAX]: 'max',
        [UnitsStats.OPERATOR_MODE]: 'mode',
        [UnitsStats.OPERATOR_RANGE]: 'range',
      },

      evolutionOfBST: 'Evolution of BST',
      evolutionOfStats: {
        all: 'Evolution of Stats (all move types)',
        byMoves: {
          [moves.MOVE_I]: 'Evolution of Stats (Infantry)',
          [moves.MOVE_A]: 'Evolution of Stats (Armored)',
          [moves.MOVE_C]: 'Evolution of Stats (Cavalry)',
          [moves.MOVE_F]: 'Evolution of Stats (Flying)',
        },
        byStats: {
          [UnitsStats.HP]: 'Evolution of Stats (HP)',
          [UnitsStats.ATK]: 'Evolution of Stats (Atk)',
          [UnitsStats.SPD]: 'Evolution of Stats (Spd)',
          [UnitsStats.DEF]: 'Evolution of Stats (Def)',
          [UnitsStats.RES]: 'Evolution of Stats (Res)',
        },
      },

      moves: {
        [moves.MOVE_I]: 'Infantry',
        [moves.MOVE_A]: 'Armored',
        [moves.MOVE_C]: 'Cavalry',
        [moves.MOVE_F]: 'Flying',
      },

      cyl: 'NH CYL {n}',
      legend: {
        nh: 'NH: New Heroes',
        cyl: 'CYL: Choose Your Legends',
      },
    },
  },

  scoreCalc: {
    headers: {
      score: 'Score',
      offenseRange: 'Offense Range',
      defenseScore: 'Defense Score',

      visibleBst: 'Visible BST',
      bst: 'BST',

      visibleSP: 'Visible SP',
      totalSP: 'Total SP',

      chosenHero: 'Chosen Hero',
      chosenHeroNotInSeason: 'Not in season',
      chosenHeroDifferentElement: 'Different element',
    },
    tooltips: {
      scoreExact:
        'Score not rounded (in order to see how close you are from the next step)',
      scoreAddedByTier: 'Score added by tier: {score}',

      realBST: 'Real BST',
      duoDuelEffectVisibleBst: 'Duel effect (as Duo)',
      legendaryDuelEffectVisibleBst: 'Duel effect (as Legendary)',
      duelSkillVisibleBst: 'Duel effect (from A skill)',
      duelEffectVisibleBst: 'Duel effect (from ?)',
      clashEffectVisibleBst: 'Clash effect',

      scoreBeforeLegendariesBonus: 'Score before legendaries bonus',
      chosenHeroScoreBeforeLegendariesBonus:
        'Chosen hero score before legendaries bonus',

      visibleMerges: 'Visible merges',

      visibleTotalSP: 'In season chosen heroes always have max SP',
      realTotalSP: 'Real Total SP',
    },
    labels: {
      arenaOrAA: 'Arena / Allegiance Battles',
      mjolnirStrike: "Mjölnir's Strike",
      modeSwitch:
        "Use Mjölnir's Strike scores instead of Arena / Allegiance Battles scores",

      seasons: 'Seasons',
      hasBonusUnit: 'Bonus unit ?',
      tier: 'Tier',

      unit: 'Unit #{index}',
      rarity: 'Rarity',
      level: 'Level',
      merges: 'Merges',
      boon: 'Boon',
      bane: 'Bane',
      blessing: 'Blessing',
      sp: '{value} SP',

      saveUnitExplanation: 'Copy the text below to save this unit.',
      loadUnitExplanation: 'Paste the copied unit text.',
      saveTeamExplanation: 'Copy the text below to save the current team.',
      loadTeamExplanation: 'Paste the copied team text.',
    },
    cta: {
      details: 'Details',
      maxScore: 'Max Score',
      loadMaxScore: 'Load Max Score',

      saveUnit: 'Save unit',
      loadUnit: 'Load unit',
      saveTeam: 'Save team',
      loadTeam: 'Load team',
      copy: 'Copy',
      paste: 'Paste',
      load: 'Load',
      close: 'Close',
    },
    errors: {
      expectedUnitGotTeam:
        'This is a team code (SCTv1), not a unit code (SCUv1)',
      expectedTeamGotUnit:
        'This is a unit code (SCUv1), not a team code (SCTv1)',
      invalidCode: 'This code is invalid',
    },
    tips: {
      header: 'Tips to increase your score:',

      useFourUnitsRarity5Level40: 'Use four 5* units at level 40.',
      useUnitsWithMaxMerges: 'Use units with maximum merges.',
      useMaxSpSkills: 'Use maximum SP skills.',
      useABonusLegendaryUnit:
        'Use a bonus unit (preferably a bonus legendary).',
      useUpToTwoLegendaries:
        'Use up to 2 legendaries of the same in-season element.',
      blessYourUnits:
        'Bless all your non-legendary units with the element of those legendaries.',

      chooseHighestBstUnits:
        'Choose units with the highest BST or legendary/duo units with the highest "Duel" effect.',
      findTierlist: 'You can find a tierlist of the best scoring units {link}.',

      completeFormulae: 'Complete formulae to calculate score.',
    },
  },
})
