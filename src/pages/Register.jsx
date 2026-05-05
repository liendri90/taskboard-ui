import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/index.js';
import { authAPI } from '../api/auth';
import { validateEmail, validatePassword, validateUsername } from '../utils/validators';
import Button from '../components/UI/Button';
import toast from 'react-hot-toast';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { login } = useAuthStore();
    const navigate = useNavigate();

    const validate = () => {
        const newErrors = {
            username: validateUsername(username),
            email: validateEmail(email),
            password: validatePassword(password),
            confirmPassword: password !== confirmPassword ? 'Пароли не совпадают' : !confirmPassword ? 'Подтвердите пароль' : null,
        };
        setErrors(newErrors);
        return !Object.values(newErrors).some(Boolean);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            const { data } = await authAPI.register({ username, email, password });
            login(data.access_token, data.refresh_token, data.user);
            toast.success('Регистрация успешна!');
            navigate('/dashboard');
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message;

            if (status === 409) {
                if (message?.includes('email')) {
                    setErrors({ ...errors, email: 'Этот email уже занят' });
                } else if (message?.includes('username')) {
                    setErrors({ ...errors, username: 'Это имя пользователя уже занято' });
                } else {
                    toast.error('Пользователь с такими данными уже существует');
                }
            } else if (status === 400) {
                toast.error('Проверьте введённые данные');
            } else {
                toast.error('Ошибка сервера. Попробуйте позже');
            }
        } finally {
            setLoading(false);
        }
    };

    const clearError = (field) => setErrors({ ...errors, [field]: null });

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-blue-500 to-sky-400 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl shadow-blue-300/30 border border-blue-100 w-full max-w-md">
                <h1 className="text-2xl font-bold text-slate-800 mb-1 text-center">Регистрация</h1>
                <p className="text-slate-400 text-sm text-center mb-6">Присоединяйтесь к TaskBoard</p>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Имя пользователя</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => { setUsername(e.target.value); clearError('username'); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.username ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="user_name"
                        />
                        {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username}</p>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.email ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="user@example.com"
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Пароль</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); clearError('password'); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="Минимум 6 символов"
                        />
                        {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Подтвердите пароль</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword'); }}
                            className={`w-full px-3 py-2.5 bg-white border rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-colors ${errors.confirmPassword ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`}
                            placeholder="Повторите пароль"
                        />
                        {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
                    </div>

                    <Button type="submit" className="w-full" size="lg" loading={loading}>
                        Зарегистрироваться
                    </Button>
                </form>

                <p className="text-center mt-5">
                    <Link to="/login" className="text-blue-500 hover:text-blue-600 font-medium text-sm transition-colors">
                        Уже есть аккаунт? Войти
                    </Link>
                </p>
            </div>
        </div>
    );
}