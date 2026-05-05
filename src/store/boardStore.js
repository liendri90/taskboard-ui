import { create } from 'zustand';

export const useBoardStore = create((set, get) => ({
    boards: [],
    currentBoard: null,
    loading: false,
    error: null,

    setBoards: (boards) => set({ boards }),
    addBoard: (board) => set({ boards: [...get().boards, board] }),
    updateBoard: (id, data) => set({
        boards: get().boards.map(b => b.id === id ? { ...b, ...data } : b),
        currentBoard: get().currentBoard?.id === id ? { ...get().currentBoard, ...data } : get().currentBoard,
    }),
    removeBoard: (id) => set({
        boards: get().boards.filter(b => b.id !== id),
        currentBoard: get().currentBoard?.id === id ? null : get().currentBoard,
    }),

    setCurrentBoard: (board) => set({ currentBoard: board }),

    addColumn: (column) => {
        const board = get().currentBoard;
        if (!board) return;
        const col = column.tasks ? column : { ...column, tasks: [] };
        set({ currentBoard: { ...board, columns: [...board.columns, col] } });
    },
    updateColumn: (id, data) => {
        const board = get().currentBoard;
        if (!board) return;
        set({
            currentBoard: {
                ...board,
                columns: board.columns.map(c => c.id === id ? { ...c, ...data } : c)
            }
        });
    },
    removeColumn: (id) => {
        const board = get().currentBoard;
        if (!board) return;
        set({
            currentBoard: {
                ...board,
                columns: board.columns.filter(c => c.id !== id)
            }
        });
    },
    reorderColumns: (orderedColumns) => {
        set({ currentBoard: { ...get().currentBoard, columns: orderedColumns } });
    },

    addTask: (task) => {
        const board = get().currentBoard;
        if (!board) return;
        // Проверяем, нет ли уже такой задачи (чтобы не дублировать)
        const exists = board.columns.some(c =>
            c.tasks?.some(t => t.id === task.id)
        );
        if (exists) return;
        set({
            currentBoard: {
                ...board,
                columns: board.columns.map(c =>
                    c.id === task.column_id
                        ? { ...c, tasks: [...(c.tasks || []), task] }
                        : c
                )
            }
        });
    },
    updateTask: (taskId, data) => {
        const board = get().currentBoard;
        if (!board) return;
        set({
            currentBoard: {
                ...board,
                columns: board.columns.map(c => ({
                    ...c,
                    tasks: (c.tasks || []).map(t => t.id === taskId ? { ...t, ...data } : t)
                }))
            }
        });
    },
    removeTask: (taskId) => {
        const board = get().currentBoard;
        if (!board) return;
        set({
            currentBoard: {
                ...board,
                columns: board.columns.map(c => ({
                    ...c,
                    tasks: (c.tasks || []).filter(t => t.id !== taskId)
                }))
            }
        });
    },
    moveTask: (taskId, fromColumnId, toColumnId, position) => {
        const board = get().currentBoard;
        if (!board) return;

        const fromColumn = board.columns.find(c => c.id === fromColumnId);
        const task = fromColumn?.tasks?.find(t => t.id === taskId);
        if (!task) return;

        const newColumns = board.columns.map(c => {
            if (c.id === fromColumnId) {
                return { ...c, tasks: (c.tasks || []).filter(t => t.id !== taskId) };
            }
            if (c.id === toColumnId) {
                const updatedTask = { ...task, column_id: toColumnId, position };
                const newTasks = [...(c.tasks || [])];
                newTasks.splice(position, 0, updatedTask);
                return { ...c, tasks: newTasks };
            }
            return c;
        });

        set({ currentBoard: { ...board, columns: newColumns } });
    },

    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));