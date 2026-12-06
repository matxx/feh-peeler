import { z } from 'zod'
import { updateSession } from 'h3'

import getConfig from '~/server/utils/session-config'

const requiredString = z
  .string({ required_error: 'Champ manquant.' })
  .min(1, { message: 'Champ manquant.' })

const schema = z.object({
  selected: requiredString,
  applied: requiredString,
})

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, schema.parse)

  const config = getConfig()
  const session = await getSession(event, config)

  const update = { ...session.data }
  update.theme = {
    selected: body.selected,
    applied: body.applied,
  }

  await updateSession(event, config, update)
})
