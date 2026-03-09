import { Play, Sparkles, Rocket } from 'lucide-react';

export default function Navbar({
    projectName,
    language,
    activeFile,
    onRun,
    isRunning,
    onDeploy,
    onToggleAI,
    aiOpen,
    containerStatus
}) {
    return (
        <nav className="h-12 bg-[#050505] border-b border-[#111] flex items-center justify-between px-4 shrink-0 select-none">

            {/* LEFT: Branding + Project Info */}
            <div className="flex items-center gap-4">
                <a href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="text-xl text-[var(--color-accent)] animate-pulse-glow">🌊</span>
                </a>
                <div className="h-4 w-[1px] bg-[#333]" />

                <div className="flex items-center gap-3">
                    <input
                        type="text"
                        defaultValue={projectName}
                        className="bg-transparent text-sm font-semibold text-white focus:outline-none focus:bg-[#111] px-2 py-1 rounded w-32 border border-transparent focus:border-[#333] transition-colors"
                    />
                    <div className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                        {language}
                    </div>
                </div>
            </div>

            {/* CENTER: Context/Breadcrumbs */}
            <div className="hidden md:flex flex-1 justify-center">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
                    {activeFile ? (
                        <>
                            {activeFile.split('/').map((part, i, arr) => (
                                <span key={i} className="flex items-center gap-2">
                                    <span className={i === arr.length - 1 ? "text-[var(--color-text-secondary)]" : ""}>
                                        {part}
                                    </span>
                                    {i < arr.length - 1 && <span>/</span>}
                                </span>
                            ))}
                        </>
                    ) : (
                        <span>No file open</span>
                    )}
                </div>
            </div>

            {/* RIGHT: Actions */}
            <div className="flex items-center gap-2.5">
                <button
                    onClick={onDeploy}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-white/20 text-white rounded hover:bg-white/10 transition-colors"
                >
                    <Rocket className="w-3.5 h-3.5" />
                    Deploy
                </button>

                <button
                    onClick={onToggleAI}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded transition-all shadow-sm ${aiOpen
                        ? 'bg-transparent text-[var(--color-accent)] border border-[var(--color-accent)]'
                        : 'bg-gradient-primary text-white border border-transparent hover:brightness-110 shadow-[0_0_10px_rgba(0,194,255,0.2)]'
                        }`}
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiOpen ? 'Close AI' : 'Ask AI'}
                </button>

                <button
                    onClick={onRun}
                    className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded hover:brightness-110 transition-all ml-2 ${isRunning
                        ? 'bg-[var(--color-error)] text-white shadow-[0_0_15px_rgba(255,51,102,0.3)]'
                        : 'bg-[var(--color-success)] text-black shadow-[0_0_15px_rgba(0,255,136,0.3)]'
                        }`}
                >
                    {isRunning ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                    {isRunning ? 'STOP' : 'RUN'}
                </button>

                <div className="h-4 w-[1px] bg-[#333] mx-1" />

                <div className="w-7 h-7 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-[10px] text-white cursor-pointer hover:shadow-[0_0_10px_rgba(123,97,255,0.5)] transition-shadow">
                    U
                </div>
            </div>
        </nav>
    );
}
