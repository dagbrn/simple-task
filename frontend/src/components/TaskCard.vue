<template>
  <div class="bg-white rounded-2xl shadow p-5 flex flex-col gap-3">
    <div class="flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1 flex-1 min-w-0">
        <h3 class="font-semibold text-gray-800 truncate">{{ task.title }}</h3>
        <p class="text-sm text-gray-500 break-words">{{ task.description }}</p>
      </div>
      <button
        @click="$emit('delete', task.id)"
        :disabled="deleting"
        class="text-gray-400 hover:text-red-500 disabled:opacity-40 transition-colors shrink-0"
        title="Delete task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
      </button>
    </div>

    <div class="flex items-center justify-between gap-2">
      <select
        :value="task.status"
        @change="handleStatusChange"
        :disabled="updating"
        class="text-xs border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
        :class="statusClass"
      >
        <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
      </select>

      <span class="text-xs text-gray-400">
        {{ formatDate(task.updated_at) }}
      </span>
    </div>

    <p v-if="error" class="text-red-500 text-xs">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const STATUSES = ['Todo', 'In Progress', 'Done']

const props = defineProps({
  task: { type: Object, required: true },
})

const emit = defineEmits(['update', 'delete'])

const updating = ref(false)
const deleting = ref(false)
const error = ref('')

const statusClass = computed(() => ({
  'border-gray-300 text-gray-700': props.task.status === 'Todo',
  'border-yellow-400 text-yellow-700 bg-yellow-50': props.task.status === 'In Progress',
  'border-green-400 text-green-700 bg-green-50': props.task.status === 'Done',
}))

async function handleStatusChange(e) {
  error.value = ''
  updating.value = true
  try {
    await emit('update', props.task.id, { status: e.target.value })
  } catch (err) {
    error.value = err?.response?.data?.detail || 'Failed to update status.'
  } finally {
    updating.value = false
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
