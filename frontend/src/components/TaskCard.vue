<template>
  <div
    class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 h-52 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    style="display: grid; grid-template-rows: auto 1fr auto;"
    @click="$emit('open', task)"
  >
    <!-- Row 1: Title + delete button -->
    <div class="flex items-center gap-2 overflow-hidden">
      <h3 class="font-semibold text-slate-800 truncate text-base flex-1 min-w-0">{{ task.title }}</h3>
      <button
        @click.stop="handleDelete"
        :disabled="deleting"
        class="text-slate-300 hover:text-red-500 disabled:opacity-40 transition-colors shrink-0"
        title="Hapus task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
      </button>
    </div>

    <!-- Row 2: Description - mengisi sisa ruang, teks di-truncate via JS -->
    <div class="pt-2 overflow-hidden">
      <p class="text-sm text-slate-500 leading-relaxed break-words">{{ displayDescription }}</p>
    </div>

    <!-- Row 3: Status pills + date -->
    <div class="pt-3 border-t border-slate-100" @click.stop>
      <p v-if="error" class="text-red-500 text-xs mb-1.5">{{ error }}</p>
      <div class="flex items-center justify-between gap-2">
        <StatusPills
          :model-value="task.status"
          :disabled="updating"
          @update:model-value="handleStatusChange"
        />
        <span class="text-xs text-slate-400 shrink-0">{{ formatDate(task.updated_at) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import StatusPills from './StatusPills.vue'

const props = defineProps({
  task: { type: Object, required: true },
})

const emit = defineEmits(['update', 'open', 'delete'])

const updating = ref(false)
const deleting = ref(false)
const error = ref('')

const displayDescription = computed(() => {
  const desc = props.task.description || ''
  if (desc.length <= 120) return desc
  return desc.slice(0, 117).trimEnd() + '...'
})

async function handleStatusChange(newStatus) {
  error.value = ''
  updating.value = true
  try {
    await emit('update', props.task.id, { status: newStatus })
  } catch (err) {
    error.value = err?.response?.data?.detail || 'Gagal memperbarui status.'
  } finally {
    updating.value = false
  }
}

async function handleDelete() {
  deleting.value = true
  try {
    await emit('delete', props.task.id)
  } finally {
    deleting.value = false
  }
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
</script>
