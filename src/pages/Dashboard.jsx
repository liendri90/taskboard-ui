import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Layout/Header';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Spinner from '../components/UI/Spinner';
import { SkeletonCard } from '../components/UI/Skeleton';
import { useBoardStore } from '../store/boardStore';
import { boardsAPI } from '../api/boards';
import { Plus, Users, Trash2, Layout } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const { boards, setBoards, addBoard, removeBoard, loading, setLoading } = useBoardStore();
    const [showModal, setShowModal] = useState(false);
    const [newBoard, setNewBoard] = useState({ title: '', description: '' });
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        fetchBoards();
    }, []);

    const fetchBoards = async () => {
        setLoading(true);
        try {
            const { data } = await boardsAPI.getAll();
            setBoards(data);
        } catch (_err) {
            toast.error('Не удалось загрузить доски');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newBoard.title.trim()) {
            setErrors({ title: 'Название обязательно' });
            return;
        }
        try {
            const { data } = await boardsAPI.create(newBoard);
            addBoard(data);
            setShowModal(false);
            setNewBoard({ title: '', description: '' });
            setErrors({});
            toast.success('Доска создана');
        } catch (_err) {
            toast.error('Не удалось создать доску');
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!confirm('Удалить доску?')) return;
        try {
            await boardsAPI.delete(id);
            removeBoard(id);
            toast.success('Доска удалена');
        } catch (_err) {
            toast.error('Не удалось удалить доску');
        }
    };

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
            <Header />
            <main className="flex-1 p-4 sm:p-6 overflow-auto">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Мои доски</h1>
                        <Button onClick={() => setShowModal(true)} className="gap-2 w-full sm:w-auto">
                            <Plus size={18} />
                            Создать доску
                        </Button>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
                        </div>
                    ) : boards.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-16"
                        >
                            <Layout size={48} className="mx-auto text-slate-300 mb-4" />
                            <p className="text-slate-500 mb-4">У вас ещё нет досок</p>
                            <Button onClick={() => setShowModal(true)} variant="secondary">
                                Создать первую доску
                            </Button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            <AnimatePresence>
                                {boards.map((board) => (
                                    <motion.div
                                        key={board.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        whileHover={{ y: -2 }}
                                        onClick={() => navigate(`/board/${board.id}`)}
                                        className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors pr-2 line-clamp-1">
                                                {board.title}
                                            </h3>
                                            {board.role === 'owner' && (
                                                <button
                                                    onClick={(e) => handleDelete(board.id, e)}
                                                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all shrink-0 p-0.5"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                        {board.description && (
                                            <p className="text-sm text-slate-500 mb-4 line-clamp-2">{board.description}</p>
                                        )}
                                        <div className="flex items-center gap-1 text-sm text-slate-400">
                                            <Users size={14} />
                                            <span>{board.members_count || 1}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </main>

            <Modal isOpen={showModal} onClose={() => { setShowModal(false); setErrors({}); }} title="Новая доска">
                <form onSubmit={handleCreate}>
                    <Input
                        label="Название"
                        value={newBoard.title}
                        onChange={(e) => { setNewBoard({ ...newBoard, title: e.target.value }); setErrors({}); }}
                        error={errors.title}
                        placeholder="Мой проект"
                    />
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Описание</label>
                        <textarea
                            value={newBoard.description}
                            onChange={(e) => setNewBoard({ ...newBoard, description: e.target.value })}
                            className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors resize-none"
                            rows={3}
                            placeholder="Описание доски (необязательно)"
                        />
                    </div>
                    <div className="flex gap-3 justify-end">
                        <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
                            Отмена
                        </Button>
                        <Button type="submit">Создать</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}