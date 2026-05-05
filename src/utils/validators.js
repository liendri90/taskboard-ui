export const validateEmail = (email) => {
    if (!email) return 'Email обязателен';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email) ? null : 'Некорректный email';
};

export const validatePassword = (password) => {
    if (!password) return 'Пароль обязателен';
    return password.length >= 6 ? null : 'Минимум 6 символов';
};

export const validateUsername = (username) => {
    if (!username) return 'Имя пользователя обязательно';
    if (username.length < 3) return 'Минимум 3 символа';
    if (username.length > 30) return 'Максимум 30 символов';
    return null;
};

export const validateRequired = (value, fieldName = 'Поле') => {
    if (!value || (typeof value === 'string' && !value.trim())) {
        return `${fieldName} обязательно`;
    }
    return null;
};