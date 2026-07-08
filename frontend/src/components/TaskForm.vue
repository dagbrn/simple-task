<template>
  <form
    class="bg-white rounded-2xl shadow p-6 flex flex-col gap-4"
    @submit.prevent="handleSubmit"
  >
    <h2 class="text-lg font-semibold text-gray-800">Add New Task</h2>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium text-gray-700">Title</label>
      <input
        v-model="form.title"
        type="text"
        placeholder="Task title"
        maxlength="200"
        class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        required
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium text-gray-700">Description</label>
      <textarea
        v-model="form.description"
        placeholder="Task description"
        rows="3"
        class="border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        required
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-sm font-medium text-gray-700">Status</label>
      <select
        v-model="form.status"
        class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>

    <button
      type="submit"
      :disabled="loading"
      class="bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
    >
      {{ loading ? 'Adding...' : 'Add Task' }}
    </button>

    <p v-if="error" class="text-red-500 text-xs">{{ error }}</p>
  </form>
</template>

<script setup>
import { ref } from 'vue'

const STATUSES = ['Todo', 'In Progress', 'Done']

const emit = defineEmits(['created'])

const form = ref({ title: '', description: '', status: 'Todo' })
const loading = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    await emit('created', { ...form.value })
    form.value = { title: '', description: '', status: 'Todo' }
  } catch (e) {
    error.value = e?.response?.data?.detail || 'Failed to create task.'
  } finally {
    loading.value = false
  }
}
</script>
