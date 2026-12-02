import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { classBookEntries, classes } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'
import { parseBody } from '../../utils/errors'

const importRowSchema = z.object({
  class_name: z.string().trim().min(1),
  week_number: z.coerce.number().int().min(1).max(60).default(1),
  good_lessons: z.coerce.number().int().min(0).default(0),
  fair_lessons: z.coerce.number().int().min(0).default(0),
  average_lessons: z.coerce.number().int().min(0).default(0),
  weak_lessons: z.coerce.number().int().min(0).default(0),
  bonus_points: z.coerce.number().int().min(-100).max(200).default(0),
  total_score: z.coerce.number().int().optional(),
  note: z.string().max(500).optional().nullable(),
})

const importSchema = z.object({
  source: z.enum(['manual', 'edu_vn']).default('edu_vn'),
  rows: z.array(importRowSchema).min(1).max(500),
})

export default defineEventHandler(async (event) => {
  const { db, actor } = await requirePermission(event, 'settings.manage')
  const input = await parseBody(event, importSchema)

  const allClasses = await db.select().from(classes)
  const classMap = new Map(allClasses.map((c) => [c.name.trim().toLowerCase(), c.id]))

  let imported = 0
  const skipped: string[] = []

  for (const row of input.rows) {
    const classId = classMap.get(row.class_name.trim().toLowerCase())
    if (!classId) {
      skipped.push(row.class_name)
      continue
    }

    const totalScore =
      row.total_score ??
      row.good_lessons * 2 + row.fair_lessons * 1 - row.weak_lessons * 5 + row.bonus_points

    const existing = await db
      .select()
      .from(classBookEntries)
      .where(
        and(
          eq(classBookEntries.classId, classId),
          eq(classBookEntries.weekNumber, row.week_number),
        ),
      )
      .get()

    if (existing) {
      await db
        .update(classBookEntries)
        .set({
          goodLessons: row.good_lessons,
          fairLessons: row.fair_lessons,
          averageLessons: row.average_lessons,
          weakLessons: row.weak_lessons,
          bonusPoints: row.bonus_points,
          totalScore,
          source: input.source,
          note: row.note ?? null,
        })
        .where(eq(classBookEntries.id, existing.id))
    } else {
      await db.insert(classBookEntries).values({
        classId,
        weekNumber: row.week_number,
        goodLessons: row.good_lessons,
        fairLessons: row.fair_lessons,
        averageLessons: row.average_lessons,
        weakLessons: row.weak_lessons,
        bonusPoints: row.bonus_points,
        totalScore,
        source: input.source,
        note: row.note ?? null,
        createdBy: actor.userId,
      })
    }
    imported++
  }

  return { imported, skipped }
})
