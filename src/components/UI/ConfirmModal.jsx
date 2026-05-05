import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, loading }) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="sm">
            <div className="text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle size={24} className="text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">{title || 'Подтвердите действие'}</h3>
                <p className="text-sm text-slate-500 mb-6">{message || 'Это действие нельзя отменить'}</p>
                <div className="flex gap-3 justify-center">
                    <Button variant="secondary" onClick={onClose}>Отмена</Button>
                    <Button variant="danger" onClick={onConfirm} loading={loading}>
                        Удалить
                    </Button>
                </div>
            </div>
        </Modal>
    );
}