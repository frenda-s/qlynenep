<script setup lang="ts">
import { Check, ClipboardCheck, Inbox, Pencil, Trash2 } from '@lucide/vue'

definePageMeta({ middleware: 'auth', layout: 'mobile' })

const { api } = useApi()

type ViolationType = { id: string; name: string; penalty_points: number }
type StudentOpt = { id: string; full_name: string; class_name?: string | null; class?: { name: string } | null }
type Violation = {
  id: string
  student_id: string
  student: { id?: string; full_name: string; class_name: string | null } | null
  note: string | null
  total_points: number
  created_at: number
  items: { name: string; penalty_points: number }[]
}

const items = ref<Violation[]>([])
const types = ref<ViolationType[]>([])
const students = ref<StudentOpt[]>([])
const loading = ref(true)
const period = ref<'' | 'today' | 'week' | 'month'>('week')

const editing = ref<Violation | null>(null)
const editStudentId = ref('')
const editStudentSearch = ref('')
const editSelected = ref<Set<string>>(new Set())
const editCustomEnabled = ref(false)
const editCustomName = ref('')
const editCustomPoints = ref<number>(5)
const editNote = ref('')
const saving = ref(false)

function fmt(ts: number) {
  return new Date(ts + 7 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ')
}

function violationSummary(v: Violation) {
  const names = v.items.map((i) => i.name)
  if (v.custom_violation) names.push(`${v.custom_violation.name} (khác)`)
  return names.join(', ')
}

function openEdit(v: Violation) {
  editing.value = v
  editStudentId.value = v.student_id
  editStudentSearch.value = ''
  editSelected.value = new Set(v.items.map((i) => i.violation_type_id))
  editCustomEnabled.value = !!v.custom_violation
  editCustomName.value = v.custom_violation?.name ?? ''
  editCustomPoints.value = v.custom_violation?.penalty_points ?? 5
  editNote.value = v.note ?? ''
}

function toggleEditType(id: string) {
  const next = new Set(editSelected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  editSelected.value = next
}

const hasValidEditCustom = computed(
  () => editCustomEnabled.value && editCustomName.value.trim().length > 0 && Number(editCustomPoints.value) >= 1,
)

async function saveEdit() {
  if (!editing.value) return
  saving.value = true
  try {
    const res = await api<{ violation: Violation }>(`/api/violations/${editing.value.id}`, {
      method: 'PUT',
      body: {
        student_id: editStudentId.value || undefined,
        violation_type_ids: [...editSelected.value],
        custom_violation: hasValidEditCustom.value
          ? { name: editCustomName.value.trim(), penalty_points: Number(editCustomPoints.value) }
          : null,
        note: editNote.value || null,
      },
    })
    const idx = items.value.findIndex((x) => x.id === editing.value!.id)
    if (idx !== -1 && res.violation) items.value[idx] = res.violation
    toast.success('Đã cập nhật vi phạm')
    editing.value = null
  } catch (e: unknown) {
    toast.error('Cập nhật thất bại', errorMessage(e))
  } finally {
    saving.value = false
  }
}

async function removeViolation(v: Violation) {
  if (!confirm(`Xóa vi phạm của ${v.student?.full_name ?? 'học sinh này'}?`)) return
  try {
    await api(`/api/violations/${v.id}`, { method: 'DELETE' })
    items.value = items.value.filter((x) => x.id !== v.id)
    toast.success('Đã xóa vi phạm')
  } catch (e: unknown) {
    toast.error('Xóa thất bại', errorMessage(e))
  }
}

const filteredStudents = computed(() => {
  const q = editStudentSearch.value.trim().toLowerCase()
  const list = students.value
  if (!q) return list.slice(0, 30)
  return list.filter((s) => s.full_name.toLowerCase().includes(q)).slice(0, 30)
})

async function loadHistory() {
  loading.value = true
  try {
    const qs = new URLSearchParams({ limit: '100' })
    if (period.value) qs.set('period', period.value)
    const vRes = await api<{ violations: Violation[] }>(`/api/violations?${qs.toString()}`)
    items.value = vRes.violations
  } finally {
    loading.value = false
  }
}

watch(period, loadHistory)

onMounted(async () => {
  try {
    const [, tRes, sRes] = await Promise.all([
      loadHistory(),
      api<{ violation_types: ViolationType[] }>('/api/violation-types'),
      api<{ students: StudentOpt[] }>('/api/students?limit=500'),
    ])
    types.value = tRes.violation_types
    students.value = sRes.students
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <header class="rule-b pb-4">
      <h1 class="serif text-2xl font-bold">Lịch sử kiểm tra</h1>
      <p class="mt-1 text-xs text-ink-muted">Các lần ghi nhận của bạn — có thể chỉnh sửa hoặc xóa sau khi gửi</p>
      <div class="mt-3 flex flex-wrap gap-1.5">
        <button
          v-for="opt in [
            { value: 'today', label: 'Hôm nay' },
            { value: 'week', label: 'Tuần này' },
            { value: 'month', label: 'Tháng này' },
            { value: '', label: 'Tất cả' },
          ]"
          :key="opt.value"
          type="button"
          class="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
          :class="period === opt.value ? 'border-ink bg-ink text-paper' : 'border-rule bg-paper text-ink-muted hover:text-ink'"
          @click="period = opt.value as '' | 'today' | 'week' | 'month'"
        >
          {{ opt.label }}
        </button>
      </div>
    </header>

    <div v-if="loading" class="mt-6 text-sm text-ink-muted">Đang tải…</div>

    <div v-else-if="items.length === 0" class="mt-10 flex flex-col items-center gap-2 text-center text-sm text-ink-muted">
      <Inbox class="h-8 w-8 text-ink-faint" />
      Chưa có lần ghi nhận nào.
    </div>

    <ul v-else class="mt-4 divide-y divide-rule">
      <li v-for="v in items" :key="v.id" class="py-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-semibold">{{ v.student?.full_name ?? 'Học sinh' }}</p>
            <p class="text-xs text-ink-muted">{{ v.student?.class_name ?? '' }}</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="serif text-lg font-bold text-accent">{{ v.total_points }}</span>
            <button
              type="button"
              class="rounded border border-rule p-1.5 text-ink-muted hover:border-ink hover:text-ink"
              title="Chỉnh sửa vi phạm"
              @click="openEdit(v)"
            >
              <Pencil class="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              class="rounded border border-rule p-1.5 text-ink-muted hover:border-accent hover:text-accent"
              title="Xóa vi phạm"
              @click="removeViolation(v)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
          <ClipboardCheck class="h-3.5 w-3.5 shrink-0" />
          <span class="truncate">{{ v.items.map((i) => i.name).join(', ') }}</span>
        </p>
        <p class="mt-0.5 text-[11px] text-ink-faint">{{ fmt(v.created_at) }}</p>
      </li>
    </ul>

    <UiDialog :open="!!editing" title="Chỉnh sửa vi phạm" @close="editing = null">
      <div v-if="editing" class="space-y-3">
        <div>
          <UiLabel>Học sinh</UiLabel>
          <UiInput v-model="editStudentSearch" class="mt-1" placeholder="Tìm tên học sinh để đổi..." />
          <select
            v-model="editStudentId"
            class="mt-1.5 w-full rounded-[10px] border border-rule bg-paper px-3 py-2 text-sm"
          >
            <option v-if="editing.student" :value="editing.student_id">
              {{ editing.student.full_name }} · {{ editing.student.class_name }} (hiện tại)
            </option>
            <option v-for="s in filteredStudents" :key="s.id" :value="s.id">
              {{ s.full_name }} · {{ s.class?.name ?? s.class_name ?? '' }}
            </option>
          </select>
        </div>
        <div class="max-h-56 space-y-1.5 overflow-y-auto pr-1">
          <button
            v-for="t in types"
            :key="t.id"
            type="button"
            class="flex w-full items-center justify-between border px-3 py-2 text-left text-sm"
            :class="editSelected.has(t.id) ? 'border-ink bg-ink text-paper' : 'border-rule bg-paper'"
            @click="toggleEditType(t.id)"
          >
            <span class="flex items-center gap-2">
              <Check v-if="editSelected.has(t.id)" class="h-3.5 w-3.5" />
              <span>{{ t.name }}</span>
            </span>
            <span>-{{ t.penalty_points }}</span>
          </button>
        </div>

        <div class="border border-rule p-2.5">
          <label class="flex items-center gap-2 text-sm font-medium">
            <input v-model="editCustomEnabled" type="checkbox" class="h-4 w-4" />
            Vi phạm khác
          </label>
          <div v-if="editCustomEnabled" class="mt-2 grid grid-cols-3 gap-2">
            <UiInput v-model="editCustomName" class="col-span-2" placeholder="Tên vi phạm" />
            <UiInput v-model.number="editCustomPoints" type="number" min="1" max="100" />
          </div>
        </div>

        <div>
          <UiLabel>Ghi chú</UiLabel>
          <UiTextarea v-model="editNote" class="mt-1" placeholder="Không bắt buộc" />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <UiButton variant="outline" @click="editing = null">Hủy</UiButton>
          <UiButton :disabled="saving || (editSelected.size === 0 && !hasValidEditCustom)" @click="saveEdit">
            {{ saving ? 'Đang lưu…' : 'Lưu thay đổi' }}
          </UiButton>
        </div>
      </div>
    </UiDialog>
  </div>
</template>
