import minBy from 'lodash-es/minBy'

// the keywords are written like: "【Divine Vein (Ice)】<br>some text"
export function getVeinHelp(
  keywords: string[],
  name: string,
): string | undefined {
  const start = `【Divine Vein (${name})】<br>`
  const texts = keywords
    .filter((text) => text.startsWith(start))
    .map((text) => text.slice(start.length))
  // the longer versions repeat the rules common to all the veins
  return minBy(texts, 'length')
}
