<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-indigo-600 text-white py-5 shadow">
      <div class="max-w-5xl mx-auto px-4">
        <h1 class="text-2xl font-bold tracking-tight">Task Tracker</h1>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
      <TaskForm @created="createTask" />

      <div v-if="loadError" class="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
        {{ loadError }}
      </div>

      <div v-if="loading" class="text-center text-gray-400 py-12">Loading tasks...</div>

      <div v-else-if="tasks.length === 0" class="text-center text-gray-400 py-12">
        No tasks yet. Add one above!
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <TaskCard
          v-for="task in tasks"
          :key="task.id"
          :task="task"
          @update="updateTask"
          @delete="deleteTask"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { taskService } from './services/taskService'
import TaskForm from './components/TaskForm.vue'
import TaskCard from './components/TaskCard.vue'

const tasks = ref([])
const loading = ref(false)
const loadError = ref('')

async function fetchTasks() {
  loading.value = true
  loadError.value = ''
  try {
    const { data } = await taskService.getAll()
    tasks.value = data
  } catch {
    loadError.value = 'Could not load tasks. Make sure the backend is running.'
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
}

async function deleteTask(id) {
  await taskService.remove(id)
  tasks.value = tasks.value.filter((t) => t.id !== id)
}

onMounted(fetchTasks)
</script>
