import { Draggable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { PRIORITIES } from '../../utils/constants';

export default function TaskCard({ task, index, onClick }) {
    const priority = PRIORITIES[task.priority] || PRIORITIES.medium;

    return (
        <Draggable draggableId={String(task.id)} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={() => onClick(task)}
                    className={`bg-white rounded-lg border p-3 mb-2 cursor-pointer transition-all hover:shadow-md ${
                        snapshot.isDragging
                            ? 'shadow-lg border-blue-300 rotate-2 z-50'
                            : 'border-slate-200 hover:border-blue-200'
                    }`}
                >
                    {task.labels && task.labels.length > 0 && (
                        <div className="flex gap-1 mb-2 flex-wrap">
                            {task.labels.map((label) => (
                                <span
                                    key={label.id}
                                    className="h-2 w-6 rounded-full shrink-0 transition-transform hover:scale-125"
                                    style={{ backgroundColor: label.color }}
                                    title={label.name}
                                />
                            ))}
                        </div>
                    )}

                    <p className="text-sm font-medium text-slate-800 mb-2 line-clamp-2">
                        {task.title}
                    </p>

                    <div className="flex items-center justify-between">
            <span
                className="text-xs px-1.5 py-0.5 rounded font-medium"
                style={{
                    backgroundColor: priority.color + '20',
                    color: priority.color,
                }}
            >
              {priority.label}
            </span>

                        {task.assignee ? (
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                                <div
                                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white font-medium shadow-sm"
                                    style={{ backgroundColor: stringToColor(task.assignee.username) }}
                                >
                                    {task.assignee.username.charAt(0).toUpperCase()}
                                </div>
                            </div>
                        ) : (
                            <User size={14} className="text-slate-300" />
                        )}
                    </div>
                </div>
            )}
        </Draggable>
    );
}

function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[Math.abs(hash) % colors.length];
}