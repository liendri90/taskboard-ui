import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { useBoardStore } from '../store/boardStore';
import { WS_EVENTS } from '../utils/constants';

export default function useWebSocket(boardId) {
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttemptsRef = useRef(0);
    const maxReconnectDelay = 30000;
    const { accessToken } = useAuthStore();
    const store = useBoardStore();

    const connect = useCallback(() => {
        if (!boardId || !accessToken) return;

        if (wsRef.current) {
            wsRef.current.close();
        }

        const wsUrl = `ws://localhost:8080/api/ws?board_id=${boardId}&token=${accessToken}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log(' WebSocket connected');
            reconnectAttemptsRef.current = 0;
        };

        ws.onmessage = (event) => {
            try {
                const { type, payload } = JSON.parse(event.data);

                switch (type) {
                    case WS_EVENTS.TASK_CREATED:
                        store.addTask(payload);
                        break;

                    case WS_EVENTS.TASK_UPDATED:
                        store.updateTask(payload.id, payload);
                        break;

                    case WS_EVENTS.TASK_MOVED:
                        store.moveTask(
                            payload.task_id,
                            payload.from_column,
                            payload.to_column,
                            payload.position
                        );
                        break;

                    case WS_EVENTS.TASK_DELETED:
                        store.removeTask(payload.task_id);
                        break;

                    case WS_EVENTS.COLUMN_CREATED:
                        store.addColumn({ ...payload, tasks: [] });
                        break;

                    case WS_EVENTS.COLUMN_UPDATED:
                        store.updateColumn(payload.id, payload);
                        break;

                    case WS_EVENTS.COLUMN_DELETED:
                        store.removeColumn(payload.column_id);
                        break;

                    case WS_EVENTS.COMMENT_CREATED:
                        break;

                    case WS_EVENTS.MEMBER_JOINED:
                        if (store.currentBoard) {
                            store.setCurrentBoard({
                                ...store.currentBoard,
                                members: [...(store.currentBoard.members || []), payload],
                            });
                        }
                        break;

                    case WS_EVENTS.MEMBER_LEFT:
                        if (store.currentBoard) {
                            store.setCurrentBoard({
                                ...store.currentBoard,
                                members: (store.currentBoard.members || []).filter(
                                    (m) => m.user_id !== payload.user_id && m.id !== payload.user_id
                                ),
                            });
                        }
                        break;

                    default:
                        console.log('Unknown event:', type, payload);
                }
            } catch (err) {
                console.error('Failed to parse WebSocket message');
            }
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        ws.onclose = (event) => {
            console.log('🔌 WebSocket disconnected');
            wsRef.current = null;

            if (!event.wasClean && reconnectAttemptsRef.current < 10) {
                const delay = Math.min(
                    1000 * Math.pow(2, reconnectAttemptsRef.current),
                    maxReconnectDelay
                );
                console.log(`🔄 Reconnecting in ${delay}ms...`);

                reconnectTimeoutRef.current = setTimeout(() => {
                    reconnectAttemptsRef.current += 1;
                    connect();
                }, delay);
            }
        };
    }, [boardId, accessToken]);

    useEffect(() => {
        connect();

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [connect]);

    const sendMessage = useCallback((type, payload) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type, payload }));
        }
    }, []);

    return {
        isConnected: wsRef.current?.readyState === WebSocket.OPEN,
        sendMessage,
    };
}