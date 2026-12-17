---
name: update-hof-resources
description: Update the Hall of Forms (HoF) resource links shown on the site (edition number, start date, revival flag, YouTube videos, Reddit infographic) in components/HallOfForms/Resources.vue, then commit. Use when the user pastes a new HoF edition with links, or asks to update HoF resources/links.
---

# Update Hall of Forms resources

Everything lives in `HALL_OF_FORMS_DETAILS`, at the bottom of
`components/HallOfForms/Resources.vue`. The template shows one link for
each non-null resource.

## Input

The user usually pastes something like:

```
- 85 - 2026-12-17
https://www.youtube.com/watch?v=xeTd0w34Zyg joel
https://www.reddit.com/r/FireEmblemHeroes/comments/1yn4lzv/recommended_forma_skills_infographic_hall_of/
```

or, for a revival:

```
- 64 revival - 2026-12-04
https://www.youtube.com/watch?v=R_fEX7oHvps joel
https://www.reddit.com/r/FireEmblemHeroes/comments/1ydma2s/recommended_forma_skills_infographic_hall_of/
```

- First line: `- <number> [revival] - <YYYY-MM-DD>`. Set `number` and
  `start_date` from it. `revival` after the number means
  `is_revival: true`; without it, `is_revival: false`. A revival keeps the
  number of the original edition (64 above). Never carry over the previous
  `is_revival` value.
- One URL for each resource. Map each one to its key:

| Key                   | Author (user's name for them)      | Site    |
| --------------------- | ---------------------------------- | ------- |
| `PM1`                 | Pheonixmaster1                     | YouTube |
| `FEHOLOGY`            | Fehology (Joel, the channel host)  | YouTube |
| `SATACHI`             | SatachiFEH                         | YouTube |
| `TACHO`               | TACHO                              | YouTube |
| `COOLEST_MAGICAL_CAT` | CoolestMagicalCat (infographic)    | Reddit  |

A name written after a URL is the author: `joel` (any case) means
`FEHOLOGY`. A Reddit "recommended forma skills infographic" post with no
name goes to `COOLEST_MAGICAL_CAT`. An unknown name: ask.

## Steps

1. Set `number`, `start_date`, `is_revival`.
2. Set each key that has a link. Set every other key to `null`, so links
   from the previous edition are never left behind.
3. Follow `.editorconfig` and Prettier (single quotes, no semicolons). A
   long URL goes on its own line after `KEY:`, as the existing
   `COOLEST_MAGICAL_CAT` entry does.
4. Show the diff and summarize it. Mention anything you assumed.
5. Commit only when the user asks (see their git rules: check the `gh`
   account is `matxx` first). Commit message, matching history:

   ```
   chore(HoF): update links (85)
   ```

   For a revival, use `(64 rev)`, with the number of the original edition.
   Don't push unless asked.
