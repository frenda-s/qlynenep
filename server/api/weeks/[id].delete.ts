import { eq } from 'drizzle-orm'
import { schoolWeeks } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'
import { parseRouteParam } from '../../utils/query'

export default defineEventHandler(async (event) => {
  const { db } = await requirePermission(event, 'settings.manage')
  const id = parseRouteParam(event, 'id')
  await db.delete(schoolWeeks).where(eq(schoolWeeks.id, id))
  return { ok: true }
})
