import api from './client';

export const tasksAPI = {
    create: (columnId, data) => api.post(`/columns/${columnId}/tasks`, data),
    getById: (id) => api.get(`/tasks/${id}`),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    delete: (id) => api.delete(`/tasks/${id}`),
    move: (id, data) => api.patch(`/tasks/${id}/move`, data),
};