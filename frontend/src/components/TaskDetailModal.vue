<template>
  <Teleport to="body">
    <Transition name="modal-backdrop">
      <div
        v-if="task"
        class="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        @click.self="handleBackdropClick"
      >
        <Transition name="modal-panel">
          <div
            v-if="task"
            class="w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]"
            @keydown.esc="handleEsc"
            tabindex="-1"
            ref="panelRef"
          >
            <!-- View Mode -->
            <template v-if="!isEditing">
              <!-- Header -->
              <div class="flex items-start gap-3 p-6 pb-4 border-b border-slate-100">
                <div class="flex-1 min-w-0">
                  <h2 class="text-xl font-bold text-slate-800 leading-snug break-words">{{ task.title }}</h2>
                </div>
                <button
                  @click="$emit('close')"
                  class="text-slate-400 hover:text-slate-600 transition-colors shrink-0 mt-0.5"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Body -->
              <div class="p-6 flex flex-col gap-4 overflow-y-auto overflow-x-hidden flex-1">
                <!-- Status badge -->
                <div>
                  <span
                    class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium"
                    :class="getStatusBadgeClass(task.status)"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDotClass(task.status)"></span>
                    {{ task.status }}
                  </span>
                </div>

                <!-- Description -->
                <div>
                  <p class="text-sm font-medium text-slate-500 mb-1.5">Deskripsi</p>
                  <p class="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap break-words">{{ task.description || '—' }}</p>
                </div>

                <!-- Metadata -->
                <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <p class="text-xs text-slate-400 mb-0.5">Dibuat</p>
                    <p class="text-sm text-slate-600">{{ formatDate(task.created_at) }}</p>
                  </div>
                  <div>
                    <p class="text-xs text-slate-400 mb-0.5">Diperbarui</p>
                    <p class="text-sm text-slate-600">{{ formatDate(task.updated_at) }}</p>
                  </div>
                </div>
              </div>

              <!-- Footer -->
              <div class="p-6 pt-4 border-t border-slate-100">
                <div v-if="!confirmingDelete" class="flex gap-2">
                  <button
                    @click="isEditing = true"
                    class="flex-1 px-4 py-2 rounded-xl border border-indigo-300 text-indigo-600 text-sm font-medium hover:bg-indigo-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    @click="confirmingDelete = true"
                    class="px-4 py-2 rounded-xl border border-red-300 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
                  >
                    Hapus
                  </button>
                </div>
                <div v-else class="flex items-center gap-3">
                  <p class="text-sm text-slate-600 flex-1">Yakin ingin menghapus task ini?</p>
                  <button
                    @click="confirmingDelete = false"
                    class="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    @click="handleDelete"
                    :disabled="deleting"
                    class="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {{ deleting ? 'Menghapus...' : 'Hapus' }}
                  </button>
                </div>
              </div>
            </template>

            <!-- Edit Mode -->
            <template v-else>
              <!-- Header -->
              <div class="flex items-center gap-3 p-6 pb-4 border-b border-slate-100">
                <h2 class="text-xl font-bold text-slate-800 flex-1">Edit Task</h2>
                <button
                  @click="cancelEdit"
                  class="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Form Body -->
              <div class="p-6 flex flex-col gap-4 overflow-y-auto flex-1">
                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-slate-700">Judul</label>
                  <input
                    v-model="editForm.title"
                    type="text"
                    maxlength="100"
                    class="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    placeholder="Judul task"
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-slate-700">Deskripsi</label>
                  <textarea
                    v-model="editForm.description"
                    rows="4"
                    class="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    placeholder="Deskripsi task"
                  ></textarea>
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-sm font-medium text-slate-700">Status</label>
                  <StatusPills v-model="editForm.status" />
                </div>

                <p v-if="editError" class="text-red-500 text-sm">{{ editError }}</p>
              </div>

              <!-- Footer -->
              <div class="p-6 pt-4 border-t border-slate-100 flex gap-2">
                <button
                  @click="cancelEdit"
                  class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  @click="handleSave"
                  :disabled="saving"
                  class="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  {{ saving ? 'Menyimpan...' : 'Simpan' }}
                </button>
              </div>
            </template>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import StatusPills from './StatusPills.vue'

const props = defineProps({
  task: { type: Object, default: null },
})

const emit = defineEmits(['close', 'update', 'delete'])

const panelRef = ref(null)
const isEditing = ref(false)
const confirmingDelete = ref(false)
const saving = ref(false)
const deleting = ref(false)
const editError = ref('')
const editForm = ref({ title: '', description: '', status: '' })

watch(
  () => props.task,
  (task) => {
    if (task) {
      isEditing.value = false
      confirmingDelete.value = false
      editError.value = ''
      nextTick(() => panelRef.value?.focus())
    }
  },
)

function handleBackdropClick() {
  if (isEditing.value) {
    cancelEdit()
  } else {
    emit('close')
  }
}

function handleEsc() {
  if (isEditing.value) {
    cancelEdit()
  } else {
    emit('close')
  }
}

function cancelEdit() {
  isEditing.value = false
  editError.value = ''
}

watch(isEditing, (val) => {
  if (val && props.task) {
    editForm.value = {
      title: props.task.title,
      description: props.task.description,
      status: props.task.status,
    }
  }
})

async function handleSave() {
  editError.value = ''
  if (!editForm.value.title.trim()) {
    editError.value = 'Judul tidak boleh kosong.'
    return
  }
  saving.value = true
  try {
    await emit('update', props.task.id, { ...editForm.value })
    isEditing.value = false
  } catch (err) {
    editError.value = err?.response?.data?.detail || 'Gagal menyimpan perubahan.'
  } finally {
    saving.value = false
  }
}

async function handleDelete() {
  deleting.value = true
  try {
    await emit('delete', props.task.id)
  } finally {
    deleting.value = false
    confirmingDelete.value = false
  }
}

const statusBadgeClass = {
  'Todo': 'bg-slate-200 text-slate-700',
  'In Progress': 'bg-amber-100 text-amber-700',
  'Done': 'bg-emerald-100 text-emerald-700',
}

const statusDotClass = {
  'Todo': 'bg-slate-500',
  'In Progress': 'bg-amber-500',
  'Done': 'bg-emerald-500',
}

function getStatusBadgeClass(status) {
  return statusBadgeClass[status] || 'bg-slate-100 text-slate-700'
}

function getStatusDotClass(status) {
  return statusDotClass[status] || 'bg-slate-500'
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.modal-backdrop-enter-active,
.modal-backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.modal-backdrop-enter-from,
.modal-backdrop-leave-to {
  opacity: 0;
}

.modal-panel-enter-active,
.modal-panel-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.modal-panel-enter-from,
.modal-panel-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
