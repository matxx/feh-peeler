// "statuses.json" of feh-data, by the name that the battle engine gives to the status
export interface IStatus {
  // index in the grid "Icon_Enhance.png" of the sprite sheet "Status"
  icon: number
  // what the skills write, when it is not the key
  text?: string
  // short text of the game
  help: string
}
