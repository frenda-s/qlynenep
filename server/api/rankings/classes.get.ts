import { requirePermission } from '../../utils/permissions'
import { classRanking } from '../../services/rankings.service'
import { rankingQuerySchema } from '../../schemas/rankings'
import { parseQuery } from '../../utils/query'
import { forbidden } from '../../utils/errors'

export default defineEventHandler(async (event) => {
  const { db, actor } = await requirePermission(event, 'rankings.view')
  const q = parseQuery(event, rankingQuerySchema)

  if (q.class_id && actor.classIds !== null && !actor.classIds.includes(q.class_id)) {
    forbidden('Bạn không phụ trách lớp này')
  }

  return await classRanking(db, q.period, {
    classId: q.class_id,
    classIds: null, // Xếp hạng lớp luôn hiển thị toàn trường / toàn khối cho cả GVCN
    grade: q.grade,
    q: q.q,
    limit: q.limit,
  })
})
