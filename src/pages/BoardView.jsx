import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Layout/Header';
import Button from '../components/UI/Button';
import ConnectionStatus from '../components/UI/ConnectionStatus';
import { SkeletonColumn } from '../components/UI/Skeleton';
import Column from '../components/Board/Column';
import TaskModal from '../components/Board/TaskModal';
import { useBoardStore } from '../store/boardStore';
import { boardsAPI } from '../api/boards';
import { columnsAPI } from '../api/columns';
import { tasksAPI } from '../api/tasks';
import useWebSocket from '../hooks/useWebSocket';
import useKeyboard from '../hooks/useKeyboard';
import { Plus, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BoardView() {
    const { id } = useParams();
    const boardId = Number(id);
    const store = useBoardStore();
    const {
        currentBoard, setCurrentBoard, addColumn, updateColumn, removeColumn,
        addTask, moveTask, loading, setLoading
    } = store;
    const [showAddColumn, setShowAddColumn] = useState(false);
    const [newColumnTitle, setNewColumnTitle] = useState('');
    const [selectedTask, setSelectedTask] = useState(null);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [newTaskColumnId, setNewTaskColumnId] = useState(null);

    const { isConnected } = useWebSocket(boardId);

    useKeyboard('n', () => {
        if (sortedColumns.length > 0) {
            const firstCol = sortedColumns[0];
            setNewTaskColumnId(firstCol.id);
            setSelectedTask(null);
            setShowTaskModal(true);
        }
    }, [currentBoard]);

    useKeyboard('Escape', () => {
        if (showTaskModal) {
            setShowTaskModal(false);
            setSelectedTask(null);
            setNewTaskColumnId(null);
        }
    }, [showTaskModal]);

    const fetchBoard = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await boardsAPI.getById(boardId);
            setCurrentBoard(data);
        } catch (_err) {
            toast.error('Не удалось загрузить доску');
        } finally {
            setLoading(false);
        }
    }, [boardId]);

    useEffect(() => {
        fetchBoard();
    }, [fetchBoard]);

    const handleAddColumn = async (e) => {
        e.preventDefault();
        if (!newColumnTitle.trim()) return;
        try {
            const { data } = await columnsAPI.create(boardId, { title: newColumnTitle });
            addColumn({ ...data, tasks: [] });
            setNewColumnTitle('');
            setShowAddColumn(false);
            toast.success('Колонка добавлена');
        } catch (_err) {
            toast.error('Не удалось создать колонку');
        }
    };

    const handleDeleteColumn = async (columnId) => {
        if (!confirm('Удалить колонку и все задачи в ней?')) return;
        try {
            await columnsAPI.delete(columnId);
            removeColumn(columnId);
            toast.success('Колонка удалена');
        } catch (_err) {
            toast.error('Не удалось удалить колонку');
        }
    };

    const handleUpdateColumn = async (columnId, title) => {
        try {
            await columnsAPI.update(columnId, { title });
            updateColumn(columnId, { title });
        } catch (_err) {
            toast.error('Не удалось обновить колонку');
        }
    };

    const handleAddTask = async (columnId, title) => {
        try {
            const { data } = await tasksAPI.create(columnId, { title });
            addTask(data);
            toast.success('Задача создана');
        } catch (_err) {
            toast.error('Не удалось создать задачу');
        }
    };

    const handleTaskClick = (task) => {
        setSelectedTask(task);
        setNewTaskColumnId(null);
        setShowTaskModal(true);
    };

    const onDragEnd = async (result) => {
        const { source, destination, draggableId, type } = result;

        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        if (type === 'COLUMN') {
            const cols = [...currentBoard.columns];
            const [moved] = cols.splice(source.index, 1);
            cols.splice(destination.index, 0, moved);

            const updatedCols = cols.map((c, i) => ({ ...c, position: i }));
            store.reorderColumns(updatedCols);

            try {
                const orderedIds = updatedCols.map(c => c.id);
                await columnsAPI.reorder({ ordered_ids: orderedIds });
            } catch (_err) {
                toast.error('Не удалось переупорядочить колонки');
                fetchBoard();
            }
        } else {
            const fromColumnId = Number(source.droppableId);
            const toColumnId = Number(destination.droppableId);
            const taskId = Number(draggableId);

            moveTask(taskId, fromColumnId, toColumnId, destination.index);

            try {
                await tasksAPI.move(taskId, {
                    column_id: toColumnId,
                    position: destination.index,
                });
            } catch (_err) {
                toast.error('Не удалось переместить задачу');
                fetchBoard();
            }
        }
    };

    if (loading || !currentBoard) {
        return (
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
                <Header />
                <main className="flex-1 overflow-x-auto p-6">
                    <div className="flex gap-4">
                        {[1, 2, 3].map(i => <SkeletonColumn key={i} />)}
                    </div>
                </main>
            </div>
        );
    }

    const sortedColumns = [...currentBoard.columns].sort(
        (a, b) => (a.position || 0) - (b.position || 0)
    );

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
            <Header />

            {/* Board header */}
            <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                    <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">{currentBoard.title}</h1>
                    <span
                        className={`w-2 h-2 rounded-full shrink-0 ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}
                        title={isConnected ? 'Онлайн' : 'Офлайн'}
                    />
                </div>
                <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400">
                    <Users size={16} />
                    <span>{currentBoard.members?.length || 1}</span>
                    <span className="text-slate-300 mx-1">|</span>
                    <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-xs text-slate-500 font-mono">N</kbd>
                    <span className="text-xs text-slate-400">новая задача</span>
                </div>
            </div>

            {/* Kanban board */}
            <DragDropContext onDragEnd={onDragEnd}>
                <main className="flex-1 overflow-x-auto overflow-y-hidden p-4 sm:p-6">
                    <Droppable droppableId="board" type="COLUMN" direction="horizontal">
                        {(provided) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className="flex gap-3 sm:gap-4 h-full items-start min-w-min pb-2"
                            >
                                <AnimatePresence>
                                    {sortedColumns.map((column, index) => (
                                        <motion.div
                                            key={column.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Column
                                                column={column}
                                                index={index}
                                                onDeleteColumn={handleDeleteColumn}
                                                onUpdateColumn={handleUpdateColumn}
                                                onAddTask={handleAddTask}
                                                onTaskClick={handleTaskClick}
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                {provided.placeholder}

                                {/* Add column */}
                                <AnimatePresence>
                                    {showAddColumn ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            className="bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 w-72 shrink-0 p-3"
                                        >
                                            <form onSubmit={handleAddColumn}>
                                                <input
                                                    autoFocus
                                                    value={newColumnTitle}
                                                    onChange={(e) => setNewColumnTitle(e.target.value)}
                                                    placeholder="Название колонки"
                                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 mb-2"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Escape') setShowAddColumn(false);
                                                    }}
                                                />
                                                <div className="flex gap-2">
                                                    <Button type="submit" size="sm">Добавить</Button>
                                                    <Button variant="ghost" size="sm" type="button" onClick={() => setShowAddColumn(false)}>
                                                        Отмена
                                                    </Button>
                                                </div>
                                            </form>
                                        </motion.div>
                                    ) : (
                                        <motion.button
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            onClick={() => setShowAddColumn(true)}
                                            className="bg-slate-100 hover:bg-slate-200 rounded-xl border-2 border-dashed border-slate-300 w-64 sm:w-72 shrink-0 p-3 text-sm text-slate-500 hover:text-slate-700 transition-colors flex items-center gap-1 h-fit sticky left-0"
                                        >
                                            <Plus size={16} />
                                            Добавить колонку
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </Droppable>
                </main>
            </DragDropContext>

            {/* Task modal */}
            <TaskModal
                task={selectedTask || (newTaskColumnId ? { columnId: newTaskColumnId } : null)}
                isOpen={showTaskModal}
                onClose={() => {
                    setShowTaskModal(false);
                    setSelectedTask(null);
                    setNewTaskColumnId(null);
                }}
            />

            <ConnectionStatus isConnected={isConnected} />
        </div>
    );
}