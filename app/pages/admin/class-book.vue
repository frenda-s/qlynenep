<script setup lang="ts">
import * as XLSX from 'xlsx'
import { BookOpen, Calendar, Download, Plus, Trash2, Upload } from '@lucide/vue'

definePageMeta({ middleware: 'admin', layout: 'admin' })

const { api, toast, errorMessage } = useApi()
const auth = useAuth()

type Week = { id: string; weekNumber: number; name: string; startDate: number; endDate: number }
type ClassOpt = { id: string; name: string; grade: number }
type ClassBookEntry = {
  id: string
  classId: string
  className: string | null
  weekNumber: number
  goodLessons: number
  fairLessons: number
  averageLessons: number
  weakLessons: number
  bonusPoints: number
  totalScore: number
  source: 'manual' | 'edu_vn'
  note: string | null
}

const weeks = ref<Week[]>([])
const classes = ref<ClassOpt[]>([])
const entries = ref<ClassBookEntry[]>([])
const selectedWeek = ref<number>(1)
const loading = ref(true)

const weekForm = reactive({
  week_number: 1,
  name: 'Tuần 1',
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10),
})

const entryForm = reactive({
  class_id: '',
  good_lessons: 0,
  fair_lessons: 0,
  average_lessons: 0,
  weak_lessons: 0,
  bonus_points: 0,
  note: '',
})

const savingWeek = ref(false)
const savingEntry = ref(false)
const importing = ref(false)

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString('vi-VN')
}

async function loadAll() {
  loading.value = true
  try {
    const [wRes, cRes, eRes] = await Promise.all([
      api<{ weeks: Week[] }>('/api/weeks'),
      api<{ classes: ClassOpt[] }>('/api/classes'),
      api<{ entries: ClassBookEntry[] }>(`/api/class-book?week_number=${selectedWeek.value}`),
    ])
    weeks.value = wRes.weeks
    classes.value = cRes.classes
    entries.value = eRes.entries
    if (!entryForm.class_id && cRes.classes[0]) {
      entryForm.class_id = cRes.classes[0].id
    }
  } catch (e: unknown) {
    toast.error('Không tải được dữ liệu', errorMessage(e))
  } finally {
    loading.value = false
  }
}

watch(selectedWeek, async () => {
  const eRes = await api<{ entries: ClassBookEntry[] }>(`/api/class-book?week_number=${selectedWeek.value}`)
  entries.value = eRes.entries
})

async function saveWeek() {
  savingWeek.value = true
  try {
    await api('/api/weeks', {
      method: 'POST',
      body: {
        week_number: Number(weekForm.week_number),
        name: weekForm.name.trim() || `Tuần ${weekForm.week_number}`,
        start_date: new Date(weekForm.start_date).getTime(),
        end_date: new Date(weekForm.end_date).getTime() + 86399999,
      },
    })
    toast.success(`Đã lưu Tuần ${weekForm.week_number}`)
    await loadAll()
  } catch (e: unknown) {
    toast.error('Lưu tuần thất bại', errorMessage(e))
  } finally {
    savingWeek.value = false
  }
}

async function removeWeek(id: string) {
  try {
    await api(`/api/weeks/${id}`, { method: 'DELETE' })
    toast.success('Đã xóa tuần học')
    await loadAll()
  } catch (e: unknown) {
    toast.error('Xóa thất bại', errorMessage(e))
  }
}

async function saveEntry() {
  if (!entryForm.class_id) return
  savingEntry.value = true
  try {
    await api('/api/class-book', {
      method: 'POST',
      body: {
        class_id: entryForm.class_id,
        week_number: selectedWeek.value,
        good_lessons: Number(entryForm.good_lessons),
        fair_lessons: Number(entryForm.fair_lessons),
        average_lessons: Number(entryForm.average_lessons),
        weak_lessons: Number(entryForm.weak_lessons),
        bonus_points: Number(entryForm.bonus_points),
        source: 'manual',
        note: entryForm.note || null,
      },
    })
    toast.success('Đã lưu sổ đầu bài')
    const eRes = await api<{ entries: ClassBookEntry[] }>(`/api/class-book?week_number=${selectedWeek.value}`)
    entries.value = eRes.entries
  } catch (e: unknown) {
    toast.error('Lưu thất bại', errorMessage(e))
  } finally {
    savingEntry.value = false
  }
}

function downloadSampleEduVn() {
  const rows = [
    ['Lớp', 'Tuần', 'Tiết tốt', 'Tiết khá', 'Tiết TB', 'Tiết yếu', 'Điểm cộng', 'Ghi chú'],
    ['10A1', selectedWeek.value, 22, 5, 1, 0, 5, 'Trực tuần tốt'],
    ['10A2', selectedWeek.value, 18, 8, 2, 0, 0, ''],
  ]
  const ws = XLSX.utils.aoa_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'SoDauBai')
  XLSX.writeFile(wb, `mau-so-dau-bai-edu-vn-tuan-${selectedWeek.value}.xlsx`)
}

async function handleImportFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  importing.value = true
  try {
    const buf = await file.arrayBuffer()
    const wb = XLSX.read(buf, { type: 'array' })
    const sheet = wb.Sheets[wb.SheetNames[0]!]
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet!)

    const rows = raw
      .map((r) => {
        const className = String(r['Lớp'] ?? r['Tên lớp'] ?? r['class_name'] ?? r['Lop'] ?? '').trim()
        if (!className) return null
        return {
          class_name: className,
          week_number: Number(r['Tuần'] ?? r['week_number'] ?? selectedWeek.value) || selectedWeek.value,
          good_lessons: Number(r['Tiết tốt'] ?? r['Giờ tốt'] ?? r['good_lessons'] ?? 0) || 0,
          fair_lessons: Number(r['Tiết khá'] ?? r['Giờ khá'] ?? r['fair_lessons'] ?? 0) || 0,
          average_lessons: Number(r['Tiết TB'] ?? r['Giờ TB'] ?? r['average_lessons'] ?? 0) || 0,
          weak_lessons: Number(r['Tiết yếu'] ?? r['Giờ yếu'] ?? r['weak_lessons'] ?? 0) || 0,
          bonus_points: Number(r['Điểm cộng'] ?? r['bonus_points'] ?? 0) || 0,
          note: r['Ghi chú'] ? String(r['Ghi chú']) : null,
        }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)

    if (rows.length === 0) {
      toast.error('Không tìm thấy dữ liệu hợp lệ trong file')
      return
    }

    const res = await api<{ imported: number; skipped: string[] }>('/api/class-book/import', {
      method: 'POST',
      body: { source: 'edu_vn', rows },
    })
    toast.success(`Đã nhập ${res.imported} lớp từ file edu.vn` + (res.skipped.length ? ` (bỏ qua: ${res.skipped.join(', ')})` : ''))
    const eRes = await api<{ entries: ClassBookEntry[] }>(`/api/class-book?week_number=${selectedWeek.value}`)
    entries.value = eRes.entries
  } catch (e: unknown) {
    toast.error('Nhập file thất bại', errorMessage(e))
  } finally {
    importing.value = false
    ;(ev.target as HTMLInputElement).value = ''
  }
}

onMounted(loadAll)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="serif text-3xl font-bold">Tuần học & Sổ đầu bài</h1>
        <p class="mt-1 text-sm text-ink-muted">Quản lý tuần học (Tuần 1, 2, 3...), nhập sổ đầu bài edu.vn và điểm cộng</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <UiButton variant="outline" @click="downloadSampleEduVn">
          <Download class="h-4 w-4" />
          Tải file mẫu edu.vn
        </UiButton>
        <label
          v-if="auth.hasPermission('settings.manage')"
          class="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90"
        >
          <Upload class="h-4 w-4" />
          <span>{{ importing ? 'Đang nhập...' : 'Nhập file edu.vn (.xlsx)' }}</span>
          <input type="file" accept=".xlsx,.xls,.csv" class="hidden" @change="handleImportFile" />
        </label>
      </div>
    </div>

    <!-- Quản lý Tuần học -->
    <UiCard class="p-5">
      <div class="flex items-center gap-2">
        <Calendar class="h-4 w-4 text-accent" />
        <h2 class="text-base font-semibold">Danh sách Tuần học</h2>
      </div>
      <div v-if="auth.hasPermission('settings.manage')" class="mt-3 grid gap-3 sm:grid-cols-5">
        <div>
          <UiLabel>Tuần số</UiLabel>
          <UiInput v-model.number="weekForm.week_number" type="number" min="1" max="60" class="mt-1" />
        </div>
        <div>
          <UiLabel>Tên tuần</UiLabel>
          <UiInput v-model="weekForm.name" placeholder="Tuần 1" class="mt-1" />
        </div>
        <div>
          <UiLabel>Từ ngày</UiLabel>
          <UiInput v-model="weekForm.start_date" type="date" class="mt-1" />
        </div>
        <div>
          <UiLabel>Đến ngày</UiLabel>
          <UiInput v-model="weekForm.end_date" type="date" class="mt-1" />
        </div>
        <div class="flex items-end">
          <UiButton class="w-full" :disabled="savingWeek" @click="saveWeek">
            <Plus class="h-4 w-4" />
            Lưu tuần
          </UiButton>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <div
          v-for="w in weeks"
          :key="w.id"
          class="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
          :class="selectedWeek === w.weekNumber ? 'border-ink bg-ink text-paper' : 'border-rule bg-paper'"
        >
          <button type="button" class="font-medium" @click="selectedWeek = w.weekNumber">
            {{ w.name }} ({{ fmtDate(w.startDate) }} - {{ fmtDate(w.endDate) }})
          </button>
          <button
            v-if="auth.hasPermission('settings.manage')"
            type="button"
            class="opacity-70 hover:opacity-100"
            @click="removeWeek(w.id)"
          >
            <Trash2 class="h-3 w-3" />
          </button>
        </div>
        <p v-if="weeks.length === 0" class="text-xs text-ink-muted">Chưa có tuần học nào. Hãy tạo Tuần 1, 2, 3...</p>
      </div>
    </UiCard>

    <!-- Nhập Sổ đầu bài & Điểm cộng -->
    <UiCard v-if="auth.hasPermission('settings.manage')" class="p-5">
      <div class="flex items-center gap-2">
        <BookOpen class="h-4 w-4 text-accent" />
        <h2 class="text-base font-semibold">Nhập Sổ đầu bài & Điểm cộng (Tuần {{ selectedWeek }})</h2>
      </div>
      <div class="mt-3 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <div class="sm:col-span-2">
          <UiLabel>Lớp</UiLabel>
          <select v-model="entryForm.class_id" class="mt-1 w-full rounded-[10px] border border-rule bg-paper px-3 py-2 text-sm">
            <option v-for="c in classes" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <UiLabel>Tiết tốt</UiLabel>
          <UiInput v-model.number="entryForm.good_lessons" type="number" min="0" class="mt-1" />
        </div>
        <div>
          <UiLabel>Tiết khá</UiLabel>
          <UiInput v-model.number="entryForm.fair_lessons" type="number" min="0" class="mt-1" />
        </div>
        <div>
          <UiLabel>Tiết TB</UiLabel>
          <UiInput v-model.number="entryForm.average_lessons" type="number" min="0" class="mt-1" />
        </div>
        <div>
          <UiLabel>Tiết yếu</UiLabel>
          <UiInput v-model.number="entryForm.weak_lessons" type="number" min="0" class="mt-1" />
        </div>
        <div>
          <UiLabel>Điểm cộng</UiLabel>
          <UiInput v-model.number="entryForm.bonus_points" type="number" class="mt-1" />
        </div>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <UiInput v-model="entryForm.note" placeholder="Ghi chú sổ đầu bài (không bắt buộc)" class="max-w-md" />
        <UiButton :disabled="savingEntry" @click="saveEntry">Lưu Sổ đầu bài</UiButton>
      </div>
    </UiCard>

    <!-- Bảng Sổ đầu bài -->
    <UiCard class="overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-rule bg-paper-dim text-xs uppercase text-ink-muted">
          <tr>
            <th class="px-4 py-3">Lớp</th>
            <th class="px-4 py-3">Tuần</th>
            <th class="px-4 py-3">Tốt / Khá / TB / Yếu</th>
            <th class="px-4 py-3">Điểm cộng</th>
            <th class="px-4 py-3">Tổng điểm SĐB</th>
            <th class="px-4 py-3">Nguồn</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-rule">
          <tr v-for="e in entries" :key="e.id">
            <td class="px-4 py-3 font-medium">{{ e.className ?? e.classId }}</td>
            <td class="px-4 py-3">Tuần {{ e.weekNumber }}</td>
            <td class="px-4 py-3">{{ e.goodLessons }} / {{ e.fairLessons }} / {{ e.averageLessons }} / {{ e.weakLessons }}</td>
            <td class="px-4 py-3 font-medium text-emerald-600">+{{ e.bonusPoints }}</td>
            <td class="px-4 py-3 font-semibold">{{ e.totalScore }}</td>
            <td class="px-4 py-3 text-xs text-ink-muted">{{ e.source === 'edu_vn' ? 'edu.vn' : 'Nhập tay' }}</td>
          </tr>
          <tr v-if="entries.length === 0">
            <td colspan="6" class="px-4 py-6 text-center text-ink-muted">Chưa có dữ liệu sổ đầu bài cho Tuần {{ selectedWeek }}.</td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
