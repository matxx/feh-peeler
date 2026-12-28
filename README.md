# FEH Peeler

## Introduction

This is the code source for the website [feh-peeler.com](https://feh-peeler.com).

All the necessary data for this website is extracted from [Fandom](https://feheroes.fandom.com/) and all ratings (for units, skills and seals) are extracted from [Game8](https://game8.co/games/fire-emblem-heroes). [This repo](https://github.com/matxx/feh-scraper) is responsible for the extraction, it then calculates a bunch of additional data and stores everything in [this repo](https://github.com/matxx/feh-data).

## Setup

1. Make sure to install the dependencies:

```bash
npm install
```

2. Create an `.env` file as shown in `.env.example`

### Battle simulator

The engine of the page `/battle-simulator` is [feh-battle-simulator](https://github.com/matxx/feh-battle-simulator). It is not on npm: `package.json` pins a commit of its repository, and npm builds it during the installation. To use a newer commit:

```bash
npm install 'git+https://github.com/matxx/feh-battle-simulator.git#<full sha of the commit>'
```

The effects of the skills and the maps of the game come from [feh-data-builder](https://github.com/matxx/feh-data-builder). They are published with the other data by [feh-data](https://github.com/matxx/feh-data).

## Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

## Adding sprite sheets from the game

Put all your sprite sheets (.plist + .png files) in the `assets/sprite-sheets` directory
and launch this script `./bin/handle_sprite_sheets.sh`

## TODO

### Features

1. (PAGE) event "see's snare" (skill pool, recommendations, ...)
1. (PAGE) add units as "owned" : add skills on owned unit as inherited skills (first step toward "complex pre-inheritance planner/helper")
1. (PAGE) list all rearmed/attuned, and a skill of skills, when you select a skill, show which rearmed/attuned can inherit it (second step toward "complex pre-inheritance planner/helper")
1. (PAGE) complex pre-inheritance planner/helper (im not the only one thinking about it : <https://www.reddit.com/r/FireEmblemHeroes/comments/1r4tedk/thinking_about_making_a_skill_inheritance/>, damn he made it <https://www.reddit.com/r/FireEmblemHeroes/comments/1raga4y/i_made_a_tool_to_plan_out_skill_inheritance_for/>)

### QoL

1. modal unit/skill : update URL on open/close
1. units: filter on ratings/grades
1. skills: filter on ratings/grades
1. how does tarteaucitron work when changing locale ? [this](https://github.com/AmauriC/tarteaucitron.js/issues/353#issuecomment-536913252) suggests you have to reload the page
1. missing translations in `pages/units-maximum-scores.vue` (alerts on each score)
1. replaces links to fandom in `pages/units-maximum-scores.vue` (alerts on each score) to the skills page with filters directly activated for 400SP B skills / 300SP seals

### Fixes

1. staff refines appear as exclusive skills (ex: "In The Fold+")

### Dev stuff

1. properly type all the `// eslint-disable-next-line @typescript-eslint/no-explicit-any`
1. properly type all the `// @ts-expect-error unsafe typings`
