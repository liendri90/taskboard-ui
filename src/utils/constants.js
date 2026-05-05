export const PRIORITIES = {
    low: { label: 'Низкий', color: '#22c55e' },
    medium: { label: 'Средний', color: '#f59e0b' },
    high: { label: 'Высокий', color: '#ef4444' },
};

export const ROLES = {
    owner: 'Владелец',
    editor: 'Редактор',
    viewer: 'Зритель',
};

export const WS_EVENTS = {
    TASK_CREATED: 'task.created',
    TASK_UPDATED: 'task.updated',
    TASK_MOVED: 'task.moved',
    TASK_DELETED: 'task.deleted',
    COLUMN_CREATED: 'column.created',
    COLUMN_UPDATED: 'column.updated',
    COLUMN_DELETED: 'column.deleted',
    COMMENT_CREATED: 'comment.created',
    MEMBER_JOINED: 'member.joined',
    MEMBER_LEFT: 'member.left',
};