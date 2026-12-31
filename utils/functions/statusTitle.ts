// keywords only have capitalized words, unlike the effects written as sentences
const KEYWORD = /^(?:[^a-z\s]\S*|of|the)(?: (?:[^a-z\s]\S*|of|the))*$/

// as in the descriptions of the skills: "【Null Follow-Up】"
export const statusTitle = (text: string) =>
  KEYWORD.test(text) ? `【${text}】` : text
