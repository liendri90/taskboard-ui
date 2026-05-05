import { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import Button from '../UI/Button';
import TaskCard from './TaskCard';

export default function Column({
                                   column,
                                   index,
                                   onDeleteColumn,
                                   onUpdateColumn,
                                   onAddTask,
                                   onTaskClick,
                                   onNewTaskClick,
                               }) {
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [editingColumn, setEditingColumn] = useState(false);
    const [columnTitle, setColumnTitle] = useState(column.title);

    const handleAddTask = (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;
        onAddTask(column.id, newTaskTitle.trim());
        setNewTaskTitle('');
        setShowAddTask(false);
    };

    const handleUpdateColumn = () => {
        if (columnTitle.trim() && columnTitle !== column.title) {
            onUpdateColumn(column.id, columnTitle.trim());
        }
        setEditingColumn(false);
    };

    return (
        <Draggable draggableId={String(column.id)} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`bg-slate-100 rounded-xl w-72 shrink-0 flex flex-col max-h-full ${
                        snapshot.isDragging ? 'shadow-lg rotate-1' : ''
                    }`}
                >
                    <div className="p-3 flex items-center justify-between border-b border-slate-200" {...provided.dragHandleProps}>
                        <div className="flex items-center gap-1 flex-1 min-w-0">
                            <GripVertical size={14} className="text-slate-400 shrink-0" />
                            {editingColumn ? (
                                <input
                                    autoFocus
                                    value={columnTitle}
                                    onChange={(e) => setColumnTitle(e.target.value)}
                                    onBlur={handleUpdateColumn}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleUpdateColumn();
                                        if (e.key === 'Escape') { setColumnTitle(column.title); setEditingColumn(false); }
                                    }}
                                    className="flex-1 px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white min-w-0"
                                />
                            ) : (
                                <h3
                                    className="font-semibold text-sm text-slate-700 cursor-pointer hover:text-blue-600 transition-colors truncate"
                                    onDoubleClick={() => setEditingColumn(true)}
                                >
                                    {column.title}
                                    <span className="ml-2 text-xs text-slate-400 font-normal">
                    {column.tasks?.length || 0}
                  </span>
                                </h3>
                            )}
                        </div>
                        <button
                            onClick={() => onDeleteColumn(column.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors shrink-0 ml-2"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>

                    <Droppable droppableId={String(column.id)} type="TASK">
                        {(provided, snapshot) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className={`p-2 flex-1 overflow-y-auto transition-colors min-h-[60px] ${
                                    snapshot.isDraggingOver ? 'bg-blue-50' : ''
                                }`}
                            >
                                {column.tasks?.map((task, index) => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        index={index}
                                        onClick={onTaskClick}
                                    />
                                ))}
                                {provided.placeholder}

                                {(!column.tasks || column.tasks.length === 0) && !snapshot.isDraggingOver && (
                                    <button
                                        onClick={() => onNewTaskClick?.()}
                                        className="w-full text-xs text-slate-400 text-center py-4 hover:text-blue-500 transition-colors"
                                    >
                                        + Добавить задачу
                                    </button>
                                )}
                            </div>
                        )}
                    </Droppable>

                    <div className="p-2 border-t border-slate-200">
                        {showAddTask ? (
                            <form onSubmit={handleAddTask} className="flex flex-col gap-1">
                                <input                  autoFocus
                                                        value={newTaskTitle}
                                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                                        placeholder="Название задачи"
                                                        className="w-full px-2 py-1.5 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white"
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Escape') { setShowAddTask(false); setNewTaskTitle(''); }
                                                        }}
                                />
                                <div className="flex gap-1">
                                    <Button type="submit" size="sm">Добавить</Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        type="button"
                                        onClick={() => { setShowAddTask(false); setNewTaskTitle(''); }}
                                    >
                                        Отмена
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <button
                                onClick={() => setShowAddTask(true)}
                                className="w-full text-left text-sm text-slate-500 hover:text-blue-600 hover:bg-white/60 rounded-lg px-2 py-1.5 transition-colors flex items-center gap-1"
                            >
                                <Plus size={16} />
                                Добавить задачу
                            </button>
                        )}
                    </div>
                </div>
            )}
        </Draggable>
    );
}