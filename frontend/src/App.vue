<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Header -->
    <header class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6 shadow-lg">
      <div class="max-w-5xl mx-auto px-4">
        <h1 class="text-2xl font-bold tracking-tight">Task Tracker</h1>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
      <TaskForm @created="createTask" />

      <div v-if="loadError" class="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
        {{ loadError }}
      </div>

      <div v-if="loading" class="text-center text-slate-400 py-12">Memuat task...</div>

      <template v-else>
        <!-- Filter tabs -->
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="tab in filterTabs"
            :key="tab.value"
            @click="selectedStatus = tab.value"
            class="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
            :class="selectedStatus === tab.value
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          >
            {{ tab.label }}
            <span
              class="text-xs px-1.5 py-0.5 rounded-full font-semibold"
              :class="selectedStatus === tab.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'"
            >
              {{ taskCounts[tab.value] }}
            </span>
          </button>
        </div>

        <!-- Empty: no tasks at all -->
        <div v-if="tasks.length === 0" class="text-center text-slate-400 py-16">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p class="font-medium text-slate-500">Belum ada task.</p>
          <p class="text-sm text-slate-400 mt-1">Tambahkan task pertama Anda di atas!</p>
        </div>

        <!-- Empty: tasks exist but filter has none -->
        <div v-else-if="filteredTasks.length === 0" class="text-center text-slate-400 py-12">
          <p class="font-medium text-slate-500">Tidak ada task dengan status "{{ selectedStatus }}".</p>
        </div>

        <!-- Task grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <TaskCard
            v-for="task in filteredTasks"
            :key="task.id"
            :task="task"
            @update="updateTask"
            @delete="deleteTask"
            @open="openTask"
          />
        </div>
      </template>
    </main>

    <!-- Task Detail Modal -->
    <TaskDetailModal
      :task="activeTask"
      @close="closeModal"
      @update="handleModalUpdate"
      @delete="handleModalDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { taskService } from './services/taskService'
import TaskForm from './components/TaskForm.vue'
import TaskCard from './components/TaskCard.vue'
import TaskDetailModal from './components/TaskDetailModal.vue'

const tasks = ref([])
const loading = ref(false)
const loadError = ref('')
const selectedStatus = ref('All')
const activeTask = ref(null)

const filterTabs = [
  { label: 'Semua', value: 'All' },
  { label: 'Todo', value: 'Todo' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Done', value: 'Done' },
]

const taskCounts = computed(() => ({
  All: tasks.value.length,
  'Todo': tasks.value.filter((t) => t.status === 'Todo').length,
  'In Progress': tasks.value.filter((t) => t.status === 'In Progress').length,
  'Done': tasks.value.filter((t) => t.status === 'Done').length,
}))

const filteredTasks = computed(() =>
  selectedStatus.value === 'All'
    ? tasks.value
    : tasks.value.filter((t) => t.status === selectedStatus.value),
)

async function fetchTasks() {
  loading.value = true
  loadError.value = ''
  try {
    const { data } = await taskService.getAll()
    tasks.value = data
  } catch {
    loadError.value = 'Tidak dapat memuat task. Pastikan backend berjalan.'
  } finally {
    loading.value = false
  }
}

async function createTask(payload) {
  const { data } = await taskService.create(payload)
  tasks.value.unshift(data)
}

async function updateTask(id, payload) {
  const { data } = await taskService.update(id, payload)
  const idx = tasks.value.findIndex((t) => t.id === id)
  if (idx !== -1) tasks.value[idx] = data
  if (activeTask.value?.id === id) activeTask.value = data
}

async function deleteTask(id) {
  await taskService.remove(id)
  tasks.value = tasks.value.filter((t) => t.id !== id)
}

function openTask(task) {
  activeTask.value = task
}

function closeModal() {
  activeTask.value = null
}

async function handleModalUpdate(id, payload) {
  await updateTask(id, payload)
}

async function handleModalDelete(id) {
  await deleteTask(id)
  closeModal()
}

onMounted(fetchTasks)
</script>
