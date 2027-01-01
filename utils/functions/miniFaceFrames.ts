// frames of the "MiniFace" sprite sheet, drawn around the portrait of a hero

/** frame (above the portrait) and pane (behind it) of a rarity, the cyan ones without rarity */
export function getMiniFaceFrames(rarity?: number) {
  const suffix = rarity && [1, 2, 3, 4, 5].includes(rarity) ? rarity : 'Heroism'

  return { frame: `Frm_${suffix}.png`, pane: `Wdw_${suffix}.png` }
}
