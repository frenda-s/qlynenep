import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { schoolWeeks } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'
import { parseBody, badRequest } from '../../utils/errors'

const createWeekSchema = z.object({
  week_number: z.coerce.number().int().min(1).max(60),
  name: z.string().trim().min(1).max(100).optional(),
  start_date: z.coerce.number().int(),
  end_date: z.coerce.number().int(),
})

export default defineEventHandler(async (event) => {
  const { db } = await requirePermission(event, 'settings.manage')
  const input = await parseBody(event, createWeekSchema)
  if (input.end_date < input.start_date) {
    badRequest('Ngày kết thúc phải sau ngày bắt đầu')
  }

  const existing = await db
    .select()
    .from(schoolWeeks)
    .where(eq(schoolWeeks.weekNumber, input.week_number))
    .get()

  const name = input.name || `Tuần ${input.week_number}`
  if (existing) {
    const [updated] = await db
      .update(schoolWeeks)
      .set({ name, startDate: input.start_date, endDate: input.end_date })
      .where(eq(schoolWeeks.id, existing.id))
      .returning()
    return { week: updated }
  }

  const [created] = await db
    .insert(schoolWeeks)
    .values({
      weekNumber: input.week_number,
      name,
      startDate: input.start_date,
      endDate: input.end_date,
    })
    .returning()

  return { week: created }
})
