import { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import { tasksAPI } from '../../api/tasks';
import { labelsAPI } from '../../api/labels';
import { commentsAPI } from '../../api/comments';
import { useBoardStore } from '../../store/boardStore';
import { useAuthStore } from '../../store/authStore';
import { PRIORITIES } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';
import { Trash2, Tag, X, Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TaskModal({ task, isOpen, onClose }) {
    const { currentBoard, updateTask, removeTask, addTask } = useBoardStore();
    const { user } = useAuthStore();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [assigneeId, setAssigneeId] = useState('');
    const [selectedLabels, setSelectedLabels] = useState([]);
    const [boardLabels, setBoardLabels] = useState([]);
    const [saving, setSaving] = useState(false);
    const [showLabels, setShowLabels] = useState(false);

    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);
    const [sendingComment, setSendingComment] = useState(false);

    const isNew = !task;

    useEffect(() => {
        if (isOpen) {
            if (task) {
                setTitle(task.title || '');
                setDescription(task.description || '');
                setPriority(task.priority || 'medium');
                setAssigneeId(task.assignee?.id || '');
                setSelectedLabels(task.labels || []);
                fetchComments(task.id);
            } else {
                setTitle('');
                setDescription('');
                setPriority('medium');
                setAssigneeId('');
                setSelectedLabels([]);
                setComments([]);
                setNewComment('');
            }
            fetchLabels();
        }
    }, [isOpen, task]);

    const fetchLabels = async () => {
        try {
            const { data } = await labelsAPI.getByBoard(currentBoard?.id);
            setBoardLabels(data);
        } catch (_err) {}
    };

    const fetchComments = async (taskId) => {
        setLoadingComments(true);
        try {
            const { data } = await commentsAPI.getByTask(taskId);
            setComments(data);
        } catch (_err) {
            setComments([]);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleSave = async () => {
        if (!title.trim()) return;
        setSaving(true);
        try {
            const payload = {
                title: title.trim(),
                description: description.trim(),
                priority,
                assignee_id: assigneeId || null,
                label_ids: selectedLabels.map(l => l.id),
            };

            if (isNew) {
                const { data } = await tasksAPI.create(task.columnId, payload);
                addTask(data);
                toast.success('Задача создана');
            } else {
                await tasksAPI.update(task.id, payload);
                updateTask(task.id, { ...payload, labels: selectedLabels });
                toast.success('Задача обновлена');
            }
            onClose();
        } catch (_err) {
            toast.error('Не удалось сохранить задачу');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Удалить задачу?')) return;
        try {
            await tasksAPI.delete(task.id);
            removeTask(task.id);
            toast.success('Задача удалена');
            onClose();
        } catch (_err) {
            toast.error('Не удалось удалить задачу');
        }
    };

    const toggleLabel = (label) => {
        setSelectedLabels(prev =>
            prev.some(l => l.id === label.id)
                ? prev.filter(l => l.id !== label.id)
                : [...prev, label]
        );
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !task) return;

        setSendingComment(true);
        try {
            const { data } = await commentsAPI.create(task.id, { text: newComment.trim() });
            const commentWithUser = {
                ...data,
                user: data.user || { id: user.id, username: user.username },
            };
            setComments(prev => [...prev, commentWithUser]);
            setNewComment('');
            toast.success('Комментарий добавлен');
        } catch (_err) {
            toast.error('Не удалось добавить комментарий');
        } finally {
            setSendingComment(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!confirm('Удалить комментарий?')) return;
        try {
            await commentsAPI.delete(commentId);
            setComments(prev => prev.filter(c => c.id !== commentId));
            toast.success('Комментарий удалён');
        } catch (_err) {
            toast.error('Не удалось удалить комментарий');
        }
    };

    const canDeleteComment = (comment) => {
        return comment.user?.id === user?.id || comment.user_id === user?.id;
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isNew ? 'Новая задача' : 'Редактирование задачи'} size="xl">
            <div className="flex gap-6 max-h-[70vh]">
                <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Название</label>
                        <input
                            autoFocus={isNew}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                            placeholder="Что нужно сделать?"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Описание</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm resize-none"
                            placeholder="Детали задачи..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Приоритет</label>
                            <div className="flex gap-1">
                                {Object.entries(PRIORITIES).map(([key, val]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setPriority(key)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                            priority === key ? 'ring-2 ring-offset-1' : 'opacity-60 hover:opacity-100'
                                        }`}
                                        style={{
                                            backgroundColor: val.color + '20',
                                            color: val.color,
                                            ringColor: val.color,
                                        }}
                                    >
                                        {val.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Исполнитель</label>
                            <select
                                value={assigneeId}
                                onChange={(e) => setAssigneeId(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                            >
                                <option value="">Не назначен</option>
                                {currentBoard?.members?.map((m) => (
                                    <option key={m.id} value={m.id}>{m.username}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Метки</label>
                        <div className="flex flex-wrap gap-1.5">
                            {selectedLabels.map((label) => (
                                <span
                                    key={label.id}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs text-white cursor-pointer"
                                    style={{ backgroundColor: label.color }}
                                    onClick={() => toggleLabel(label)}
                                >
                  {label.name}
                                    <X size={12} />
                </span>
                            ))}
                            <button
                                type="button"
                                onClick={() => setShowLabels(!showLabels)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border border-dashed border-slate-300 text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
                            >
                                <Tag size={12} />
                                Добавить
                            </button>
                        </div>

                        {showLabels && (
                            <div className="mt-2 p-2 border border-slate-200 rounded-lg bg-slate-50 flex flex-wrap gap-1">
                                {boardLabels.map((label) => (
                                    <button
                                        key={label.id}
                                        type="button"
                                        onClick={() => toggleLabel(label)}
                                        className={`px-2 py-1 rounded-full text-xs text-white transition-opacity ${
                                            selectedLabels.some(l => l.id === label.id) ? 'opacity-100 ring-2 ring-offset-1 ring-slate-400' : 'opacity-50 hover:opacity-80'
                                        }`}
                                        style={{ backgroundColor: label.color }}
                                    >
                                        {label.name}
                                    </button>
                                ))}
                                {boardLabels.length === 0 && (
                                    <p className="text-xs text-slate-400 p-1">Нет меток</p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between pt-2 border-t border-slate-200">
                        {!isNew && (
                            <Button variant="danger" size="sm" onClick={handleDelete}>
                                <Trash2 size={14} className="mr-1" />
                                Удалить
                            </Button>
                        )}
                        <div className="flex gap-2 ml-auto">
                            <Button variant="secondary" size="sm" onClick={onClose}>
                                Отмена
                            </Button>
                            <Button size="sm" onClick={handleSave} loading={saving}>
                                {isNew ? 'Создать' : 'Сохранить'}
                            </Button>
                        </div>
                    </div>
                </div>

                {!isNew && (
                    <div className="w-80 shrink-0 flex flex-col border-l border-slate-200 pl-6">
                        <div className="flex items-center gap-2 mb-4">
                            <MessageSquare size={16} className="text-slate-500" />
                            <h3 className="font-semibold text-sm text-slate-700">
                                Комментарии ({comments.length})
                            </h3>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 mb-3">
                            {loadingComments ? (
                                <p className="text-xs text-slate-400 text-center py-4">Загрузка...</p>
                            ) : comments.length === 0 ? (
                                <p className="text-xs text-slate-400 text-center py-4">
                                    Нет комментариев. Будьте первым!
                                </p>
                            ) : (
                                comments.map((comment) => (
                                    <div key={comment.id} className="group">
                                        <div className="flex items-start gap-2">
                                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs text-white font-medium shrink-0 mt-0.5">
                                                {(comment.user?.username || comment.username || '?').charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-700">
                            {comment.user?.username || comment.username || 'Пользователь'}
                          </span>
                                                    <span className="text-xs text-slate-400">
                            {formatDate(comment.created_at)}
                          </span>
                                                </div>
                                                <p className="text-sm text-slate-600 mt-0.5 break-words">
                                                    {comment.text}
                                                </p>
                                            </div>
                                            {canDeleteComment(comment) && (
                                                <button
                                                    onClick={() => handleDeleteComment(comment.id)}
                                                    className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <form onSubmit={handleAddComment} className="flex gap-2">
                            <input
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Написать комментарий..."
                                className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                            <Button
                                type="submit"
                                size="sm"
                                loading={sendingComment}
                                disabled={!newComment.trim()}
                            >
                                <Send size={14} />
                            </Button>
                        </form>
                    </div>
                )}
            </div>
        </Modal>
    );
}