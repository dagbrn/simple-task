import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
})

export const taskService = {
  getAll() {
    return api.get('/tasks')
  },
  create(payload) {
    return api.post('/tasks', payload)
  },
  update(id, payload) {
    return api.put(`/tasks/${id}`, payload)
  },
  getById(id) {
    return api.get(`/tasks/${id}`)
  },
  remove(id) {
    return api.delete(`/tasks/${id}`)
  },
}
