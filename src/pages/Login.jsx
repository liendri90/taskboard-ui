import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/index.js';
import { authAPI } from '../api/auth';
import { validateEmail, validateRequired } from '../utils/validators';
import Button from '../components/UI/Button';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { login } = useAuthStore();
    const navigate = useNavigate();

    const validate = () => {
        const newErrors = {
            email: validateEmail(email),
            password: validateRequired(password, 'Пароль'),
        };
        setErrors(newErrors);
        return !Object.values(newErrors).some(Boolean);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            const { data } = await authAPI.login({ email, password });
            login(data.access_token, data.refresh_token, data.user);
            toast.success('Добро пожаловать!');
            navigate('/dashboard');
        } catch (err) {
            const status = err.response?.status;
            if (status === 401) {
                toast.error('Неверный email или пароль');
            } else if (status === 500) {
                toast.error('Ошибка сервера. Попробуйте позже');
            } else {
                toast.error('Не удалось войти');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-blue-500 to-sky-400 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl shadow-blue-300/30 border border-blue-100 w-full max-w-md">
                <h1 className="text-2xl font-bold text-slate-800 mb-1 text-center">Вход в TaskBoard</h1>
                <p className="text-slate-400 text-sm text-center mb-6">Управляйте задачами легко</p>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: null }); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.email ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="user@example.com"
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Пароль</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: null }); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="••••••"
                        />
                        {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                    </div>

                    <Button type="submit" className="w-full" size="lg" loading={loading}>
                        Войти
                    </Button>
                </form>

                <p className="text-center mt-5">
                    <Link to="/register" className="text-blue-500 hover:text-blue-600 font-medium text-sm transition-colors">
                        Нет аккаунта? Зарегистрироваться
                    </Link>
                </p>
            </div>
        </div>
    );
}