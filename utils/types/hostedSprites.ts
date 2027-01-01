/** an icon of a sprite sheet hosted with the data: these sheets have no .plist, so its position is computed */
export interface HostedSprite {
  url: string
  // width of the sheet
  sheetWidth: number
  // top left corner of the icon
  x: number
  y: number
  // width and height of the icon
  iconSize: number
}
