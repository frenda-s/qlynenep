import { and, desc, eq } from 'drizzle-orm'
import { classBookEntries, classes } from '../../database/schema'
import { requirePermission } from '../../utils/permissions'

export default defineEventHandler(async (event) => {
  const { db } = await requirePermission(event, 'rankings.view')
  const query = getQuery(event)
  const weekNumber = query.week_number ? Number(query.week_number) : undefined
  const classId = query.class_id ? String(query.class_id) : undefined

  const conditions = []
  if (weekNumber && !Number.isNaN(weekNumber)) {
    conditions.push(eq(classBookEntries.weekNumber, weekNumber))
  }
  if (classId) {
    conditions.push(eq(classBookEntries.classId, classId))
  }

  const rows = await db
    .select({
      id: classBookEntries.id,
      classId: classBookEntries.classId,
      className: classes.name,
      weekNumber: classBookEntries.weekNumber,
      goodLessons: classBookEntries.goodLessons,
      fairLessons: classBookEntries.fairLessons,
      averageLessons: classBookEntries.averageLessons,
      weakLessons: classBookEntries.weakLessons,
      bonusPoints: classBookEntries.bonusPoints,
      totalScore: classBookEntries.totalScore,
      source: classBookEntries.source,
      note: classBookEntries.note,
      createdAt: classBookEntries.createdAt,
    })
    .from(classBookEntries)
    .leftJoin(classes, eq(classBookEntries.classId, classes.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(classBookEntries.weekNumber), classes.name)

  return { entries: rows }
})
