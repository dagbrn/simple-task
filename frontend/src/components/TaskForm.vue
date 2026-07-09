<template>
  <form
    class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col gap-4"
    @submit.prevent="handleSubmit"
  >
    <div class="flex items-center gap-2">
      <div class="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
        <svg class="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <h2 class="text-lg font-semibold text-slate-800">Tambah Task Baru</h2>
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium text-slate-700">Judul</label>
      <input
        v-model="form.title"
        type="text"
        placeholder="Judul task"
        maxlength="100"
        class="border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder:text-slate-400"
        required
      />
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium text-slate-700">Deskripsi</label>
      <textarea
        v-model="form.description"
        placeholder="Deskripsi task"
        rows="3"
        class="border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors placeholder:text-slate-400"
        required
      />
    </div>

    <div class="flex flex-col gap-1.5">
      <label class="text-sm font-medium text-slate-700">Status</label>
      <StatusPills v-model="form.status" />
    </div>

    <button
      type="submit"
      :disabled="loading"
      class="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50 transition-colors"
    >
      {{ loading ? 'Menambahkan...' : 'Tambah Task' }}
    </button>

    <p v-if="error" class="text-red-500 text-xs">{{ error }}</p>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import StatusPills from './StatusPills.vue'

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
    error.value = e?.response?.data?.detail || 'Gagal membuat task.'
  } finally {
    loading.value = false
  }
}
</script>
