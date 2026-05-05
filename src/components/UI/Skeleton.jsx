export function SkeletonCard() {
    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
            <div className="h-5 bg-slate-200 rounded w-2/3 mb-3" />
            <div className="h-4 bg-slate-100 rounded w-full mb-2" />
            <div className="h-4 bg-slate-100 rounded w-3/4" />
        </div>
    );
}

export function SkeletonColumn() {
    return (
        <div className="bg-slate-100 rounded-xl w-72 shrink-0 p-3 animate-pulse">
            <div className="h-5 bg-slate-200 rounded w-1/2 mb-3" />
            <div className="space-y-2">
                <div className="h-16 bg-slate-200 rounded-lg" />
                <div className="h-16 bg-slate-200 rounded-lg" />
                <div className="h-16 bg-slate-200 rounded-lg" />
            </div>
        </div>
    );
}