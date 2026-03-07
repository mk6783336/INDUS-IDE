import { RefreshCw, ExternalLink, Play } from 'lucide-react';

export default function Preview({ url, onRefresh }) {
    return (
        <div className="h-full flex flex-col bg-[var(--color-surface)] border-l border-[var(--color-border)]">
            {/* Header */}
            <div className="flex items-center justify-between px-3 h-9 border-b border-[var(--color-border)] shrink-0">
                <span className="text-[11px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Preview
                </span>
                <div className="flex items-center gap-1">
                    <button
                        onClick={onRefresh}
                        className="p-1 rounded hover:bg-[var(--color-surface-3)] transition-colors"
                    >
                        <RefreshCw className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                    </button>
                    {url && (
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded hover:bg-[var(--color-surface-3)] transition-colors"
                        >
                            <ExternalLink className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                        </a>
                    )}
                </div>
            </div>

            {/* Content */}
            {url ? (
                <iframe
                    src={url}
                    className="flex-1 w-full bg-white"
                    title="App Preview"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-3)] flex items-center justify-center mb-4">
                        <Play className="w-6 h-6 text-[var(--color-text-muted)]" />
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)] mb-1">No app running</p>
                    <p className="text-xs text-[var(--color-text-muted)]">Click <span className="text-[var(--color-success)] font-medium">RUN</span> to start your app</p>
                </div>
            )}
        </div>
    );
}
