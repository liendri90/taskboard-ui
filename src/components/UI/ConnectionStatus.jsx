import {  WifiOff } from 'lucide-react';

export default function ConnectionStatus({ isConnected }) {
    if (isConnected) return null;
    return (
        <div className="fixed bottom-4 left-4 z-50 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
            <WifiOff size={16} />
            <span>Подключение потеряно</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse ml-1" />
        </div>
    );
}