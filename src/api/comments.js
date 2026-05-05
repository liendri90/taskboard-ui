import api from './client';

export const commentsAPI = {
    getByTask: (taskId) => api.get(`/tasks/${taskId}/comments`),
    create: (taskId, data) => api.post(`/tasks/${taskId}/comments`, data),
    delete: (id) => api.delete(`/comments/${id}`),
};