# Sprite sheets

Where the icons still stored as separate images exist in the sprite sheets of the game,
and why they have not been replaced (January 2027).

## How to display an icon from a sheet

- `AppSpriteSheet`: sheets with a `.plist`, stored in `assets/sprite-sheets`.
  All their frames are listed on `/dev/sprite-sheets`.
- `AppHostedSprite`: images without a `.plist`, either hosted with the data
  (`Skill_Passive{N}`, `Icon_Weapon_Bonus`, `Summon_Rarity`) or built by us (`assets/icons/orbs.webp`).

## When is it worth it ?

A sheet is downloaded in full to display a single icon, then the browser keeps it for a year.
So replacing small images is a gain when the visitors already load the sheet for something else (like `Item_2` or `Status`),
and a loss when these icons are the only reason to download it.

No page for visitors uses `Common`, `Resonate`, `UnitEdit` or `UnitEdit_2` for now.
If one starts to, the icons below found in the same sheet become worth replacing.

## Remaining images

Paths are relative to `assets/icons`.

| Images                                        | Size now | Source in the game                                                     | Size of the sheet |
| --------------------------------------------- | -------- | ---------------------------------------------------------------------- | ----------------- |
| `skills/{weapon,assist,special}.png`          | 15 KB    | `Skill_Passive1`, icons 1, 2 and 3 (`getSkillIconPosition`)            | 768 KB            |
| `skills/{a,b,c}.png`                          | 11 KB    | `Common`, `Icon_Passive{A,B,C}_L.png` (or the smaller ones, no `_L`)   | 2.3 MB            |
| `skills/s.png`                                | 4 KB     | `Common`, `Icon_PassiveS_L.png` (or the smaller `Icon_AccessoryS.png`) | 2.3 MB            |
| `skills/x.png`                                | 3 KB     | `Resonate`, `Icon_PassiveX_L.png` (or the smaller `Icon_PassiveX.png`) | 186 KB            |
| `check.png`                                   | 15 KB    | `Common`, `Icon_Checked.png`                                           | 2.3 MB            |
| `cross.png`                                   | 5 KB     | `Common`, `Icon_Error.png`                                             | 2.3 MB            |
| `resplendent.png`                             | 32 KB    | `UnitEdit_2`, `Icon_GodWear_L.png`                                     | 1.2 MB            |
| `weapon_types/{red,blue,green,colorless}.png` | 16 KB    | `UnitEdit`, `Icon_Weapon_{Red,Blue,Green,Gray}.png`                    | 1.6 MB            |
| `unit_types/*.png`                            | 177 KB   | spread over several sheets                                             |                   |
| `fehpass.png`                                 | 124 KB   | a single image in the game files, not a sheet                          |                   |
| `grade/*.png`                                 | 31 KB    | not from the game                                                      |                   |
| `rarity`: the 4.5 stars                       |          | made by hand, not in the game                                          |                   |

- `skills/{weapon,assist,special}.png` are the easiest to replace: `Skill_Passive1` is already hosted
  and loaded to display the icons of the skills.
- `Status` has similar icons (`Icon_Attack.png`, `Icon_Support.png`), but plainer and without the dark border:
  they are not the ones we use.

## Expandable backgrounds

`Common` holds backgrounds for texts and buttons (`Wdw_Common*`, `Frm_*`, `Btn_*`) which the game seems to stretch:
the corners keep their size and only the middle expands ("9-slice").

- The margins of the corners are not in the `.plist`, and were not found in the layout files (`.csb`) of the game.
  They have to be measured on the image, for each background.
- CSS can do it with `border-image-slice`, but `border-image` only takes a whole image, not a part of a sheet:
  either extract the background in its own file, or write a component which draws the 9 parts from the sheet.
- Some frames are rotated in the sheet: they have to be rotated back first, as `AppSpriteSheet` does.
