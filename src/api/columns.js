import api from './client';

export const columnsAPI = {
    create: (boardId, data) => api.post(`/boards/${boardId}/columns`, data),
    update: (id, data) => api.put(`/columns/${id}`, data),
    delete: (id) => api.delete(`/columns/${id}`),
    reorder: (data) => api.patch('/columns/reorder', data),
};