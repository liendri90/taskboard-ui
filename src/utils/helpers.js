import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export const formatDate = (dateString) => {
    if (!dateString) return '';
    return formatDistanceToNow(new Date(dateString), {
        addSuffix: true,
        locale: ru,
    });
};

export const truncateText = (text, maxLength = 100) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
};