// ids that changed since users saved them: { old => new }
const RENAMED_IDS = new Map([
  // Sharena: Borrowed Divinity, her id was wrong on the wiki
  ['PID_シャロン22025味方', 'PID_シャロン2味方'],
])

export function fixRenamedId(id: string): string {
  return RENAMED_IDS.get(id) ?? id
}

/**
 * `JSON.parse` for everything saved by users (local storage, uploaded files,
 * score calc codes...): the old ids it contains are replaced, at any depth.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function parseSavedJson<T = any>(json: string): T {
  return JSON.parse(json, (_key, value) =>
    typeof value === 'string' ? fixRenamedId(value) : value,
  )
}
