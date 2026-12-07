# CLAUDE.md

## Styles

- Use Vuetify helper classes as much as possible (`text-yellow-darken-2`, `cursor-pointer`, `pa-0`, `ma-0`, `bg-transparent`, `border-0`, `align-baseline`, …) and rely on Vuetify's CSS reset.
- Never rewrite in CSS a style Vuetify already provides. For example, the reset already gives buttons no padding or margin, `font: inherit`, a transparent background, no border and a pointer cursor.
- Before writing CSS, look for an existing utility class or reset rule in `node_modules/vuetify/dist/vuetify.css`.
- Write custom CSS only for what Vuetify can't do (e.g. the in-game look of skill keyword tooltips in `components/Skill/Keyword.vue`).
