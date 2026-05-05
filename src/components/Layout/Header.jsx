import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Layout } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Button from '../UI/Button';

export default function Header() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm">
            <Link to="/dashboard" className="flex items-center gap-2.5 text-blue-500 hover:text-blue-600 transition-colors">
                <Layout size={22} />
                <span className="font-bold text-lg text-slate-800">TaskBoard</span>
            </Link>

            <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600">{user?.username}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut size={16} className="mr-1.5" />
                    Выйти
                </Button>
            </div>
        </header>
    );
}