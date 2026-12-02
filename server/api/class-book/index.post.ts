import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { classBookEntries } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'
import { parseBody } from '../../utils/errors'

const upsertClassBookSchema = z.object({
  class_id: z.string().min(1),
  week_number: z.coerce.number().int().min(1).max(60),
  good_lessons: z.coerce.number().int().min(0).default(0),
  fair_lessons: z.coerce.number().int().min(0).default(0),
  average_lessons: z.coerce.number().int().min(0).default(0),
  weak_lessons: z.coerce.number().int().min(0).default(0),
  bonus_points: z.coerce.number().int().min(-100).max(200).default(0),
  total_score: z.coerce.number().int().optional(),
  source: z.enum(['manual', 'edu_vn']).default('manual'),
  note: z.string().max(500).optional().nullable(),
})

export default defineEventHandler(async (event) => {
  const { db, actor } = await requirePermission(event, 'settings.manage')
  const input = await parseBody(event, upsertClassBookSchema)

  const computedScore =
    input.total_score ??
    input.good_lessons * 2 + input.fair_lessons * 1 - input.weak_lessons * 5 + input.bonus_points

  const existing = await db
    .select()
    .from(classBookEntries)
    .where(
      and(
        eq(classBookEntries.classId, input.class_id),
        eq(classBookEntries.weekNumber, input.week_number),
      ),
    )
    .get()

  if (existing) {
    const [updated] = await db
      .update(classBookEntries)
      .set({
        goodLessons: input.good_lessons,
        fairLessons: input.fair_lessons,
        averageLessons: input.average_lessons,
        weakLessons: input.weak_lessons,
        bonusPoints: input.bonus_points,
        totalScore: computedScore,
        source: input.source,
        note: input.note ?? null,
      })
      .where(eq(classBookEntries.id, existing.id))
      .returning()
    return { entry: updated }
  }

  const [created] = await db
    .insert(classBookEntries)
    .values({
      classId: input.class_id,
      weekNumber: input.week_number,
      goodLessons: input.good_lessons,
      fairLessons: input.fair_lessons,
      averageLessons: input.average_lessons,
      weakLessons: input.weak_lessons,
      bonusPoints: input.bonus_points,
      totalScore: computedScore,
      source: input.source,
      note: input.note ?? null,
      createdBy: actor.userId,
    })
    .returning()

  return { entry: created }
})
