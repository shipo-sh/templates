import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

// Shipo's healthcheck: the first call starts Payload (and applies pending migrations),
// then each call checks the database answers.
export const GET = async () => {
  try {
    const payload = await getPayload({ config: configPromise })
    await payload.count({ collection: 'users' })
    return Response.json({ status: 'ok' })
  } catch (err) {
    console.error('health:', err)
    return Response.json({ status: 'error' }, { status: 503 })
  }
}
