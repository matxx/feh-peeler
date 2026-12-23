// Simplified skill descriptions, as rendered by feh-extractor from the in-game text:
//
//   - if {unit}{initiates} or {foe} HP ≥ 75%:
//     - {unit} A/S/D/R+14{*:number of foes within 3 rows or 3 columns centered on unit × 3, + 5 (max 14)}
//     - [Potent Follow X%]
//
// - each line is a bullet, indented by 2 spaces per level
// - {name} is an icon placeholder (see SIMPLIFIED_ICONS)
// - [Name] is a keyword (the 【Name】 of the full description)
// - {*:detail} is the calculation of the amount before it, shown on hover

export const SIMPLIFIED_ICONS = [
  'unit',
  'ally',
  'allies',
  'foe',
  'foes',
  'target',
  'initiates',
  'style',
] as const
export type SimplifiedIcon = (typeof SIMPLIFIED_ICONS)[number]

export type SimplifiedToken =
  | { kind: 'text'; text: string }
  | { kind: 'icon'; icon: SimplifiedIcon }
  | { kind: 'keyword'; name: string }
  | { kind: 'calculation'; detail: string }

export interface SimplifiedLine {
  depth: number
  tokens: SimplifiedToken[]
}

const LINE = /^(?<indent>(?: {2})*)- (?<text>.*)$/
const TOKEN =
  /\{\*:(?<detail>[^}]*)\}|\{(?<icon>[a-z_]+)\}|\[(?<keyword>[^\]]+)\]/g

function isIcon(name: string): name is SimplifiedIcon {
  return (SIMPLIFIED_ICONS as readonly string[]).includes(name)
}

export function tokenizeSimplified(text: string): SimplifiedToken[] {
  const tokens: SimplifiedToken[] = []
  let last = 0

  for (const match of text.matchAll(TOKEN)) {
    if (match.index > last) {
      tokens.push({ kind: 'text', text: text.slice(last, match.index) })
    }
    const { detail, icon, keyword } = match.groups || {}
    if (detail !== undefined) tokens.push({ kind: 'calculation', detail })
    else if (icon && isIcon(icon)) tokens.push({ kind: 'icon', icon })
    else if (keyword) tokens.push({ kind: 'keyword', name: keyword })
    else tokens.push({ kind: 'text', text: match[0] })
    last = match.index + match[0].length
  }
  if (last < text.length) tokens.push({ kind: 'text', text: text.slice(last) })

  return tokens
}

export function parseSimplified(text: string): SimplifiedLine[] {
  return text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const match = LINE.exec(line)
      if (!match?.groups) return { depth: 0, tokens: tokenizeSimplified(line) }

      return {
        depth: match.groups.indent.length / 2,
        tokens: tokenizeSimplified(match.groups.text),
      }
    })
}
