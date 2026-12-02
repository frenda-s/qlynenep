import { asc } from 'drizzle-orm'
import { schoolWeeks } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'

export default defineEventHandler(async (event) => {
  const { db } = await requirePermission(event, 'rankings.view')
  const weeks = await db.select().from(schoolWeeks).orderBy(asc(schoolWeeks.weekNumber))
  return { weeks }
})
