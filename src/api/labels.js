import api from './client';

export const labelsAPI = {
    getByBoard: (boardId) => api.get(`/boards/${boardId}/labels`),
    create: (boardId, data) => api.post(`/boards/${boardId}/labels`, data),
    update: (id, data) => api.put(`/labels/${id}`, data),
    delete: (id) => api.delete(`/labels/${id}`),
    attach: (taskId, labelId) => api.post(`/tasks/${taskId}/labels/${labelId}`),
    detach: (taskId, labelId) => api.delete(`/tasks/${taskId}/labels/${labelId}`),
};