import api from './client';

export const boardsAPI = {
    getAll: () => api.get('/boards'),
    getById: (id) => api.get(`/boards/${id}`),
    create: (data) => api.post('/boards', data),
    update: (id, data) => api.put(`/boards/${id}`, data),
    delete: (id) => api.delete(`/boards/${id}`),
    addMember: (boardId, data) => api.post(`/boards/${boardId}/members`, data),
    removeMember: (boardId, userId) => api.delete(`/boards/${boardId}/members/${userId}`),
};