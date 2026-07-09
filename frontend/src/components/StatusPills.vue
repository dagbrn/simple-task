<template>
  <div class="flex flex-wrap gap-1.5">
    <button
      v-for="s in STATUSES"
      :key="s.value"
      type="button"
      :disabled="disabled"
      @click="handleClick(s.value)"
      class="px-3 py-1 text-xs font-medium rounded-full border transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      :class="getClass(s.value)"
    >
      {{ s.label }}
    </button>
  </div>
</template>

<script setup>
const STATUSES = [
  { value: 'Todo', label: 'Todo' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Done', label: 'Done' },
]

const props = defineProps({
  modelValue: { type: String, required: true },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

function handleClick(value) {
  if (value === props.modelValue) return
  emit('update:modelValue', value)
}

function getClass(value) {
  if (value === props.modelValue) {
    if (value === 'Todo') return 'bg-slate-600 border-slate-600 text-white'
    if (value === 'In Progress') return 'bg-amber-500 border-amber-500 text-white'
    if (value === 'Done') return 'bg-emerald-500 border-emerald-500 text-white'
  }
  if (value === 'Todo') return 'border-slate-300 text-slate-500 hover:bg-slate-50'
  if (value === 'In Progress') return 'border-amber-300 text-amber-600 hover:bg-amber-50'
  if (value === 'Done') return 'border-emerald-300 text-emerald-600 hover:bg-emerald-50'
}
</script>
