import { X } from 'lucide-react';

const getFileColor = (filename) => {
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return '#F7DF1E';
    if (filename.endsWith('.py')) return '#3776AB';
    if (filename.endsWith('.json')) return '#00ADD8';
    if (filename.endsWith('.css')) return '#264de4';
    if (filename.endsWith('.html')) return '#e34c26';
    if (filename.endsWith('.md')) return '#ffffff';
    return '#888888';
};

export default function Tabs({ openFiles, activeFile, onSelectFile, onCloseFile, unsaved }) {
    if (openFiles.length === 0) return <div className="h-9 bg-[#050505] border-b border-[#111]" />;

    return (
        <div className="h-9 bg-[#050505] flex items-end border-b border-[#111] overflow-x-auto overflow-y-hidden select-none" style={{ scrollbarWidth: 'none' }}>
            {openFiles.map(file => {
                const isActive = file === activeFile;
                const isUnsaved = unsaved.has(file);
                const color = getFileColor(file);
                const name = file.split('/').pop() || file;

                return (
                    <div
                        key={file}
                        onClick={() => onSelectFile(file)}
                        className={`
              h-[35px] flex items-center justify-between min-w-[120px] max-w-[200px] px-3 
              border-r border-[#111] cursor-pointer group transition-colors relative
              ${isActive
                                ? 'bg-[#0D0D0D] text-white border-t-[1.5px] border-t-[var(--color-accent)]'
                                : 'bg-[#050505] text-[#888888] hover:bg-[#0A0A0A] border-t-[1.5px] border-t-transparent hover:text-white'}
            `}
                    >
                        {/* Overlay gradient for text fade */}
                        <div className={`absolute right-6 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-${isActive ? '[#0D0D0D]' : '[#050505]'} group-hover:to-${isActive ? '[#0D0D0D]' : '[#0A0A0A]'}`} />

                        <div className="flex items-center gap-2 truncate pr-4">
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                            <span className={`text-[13px] truncate ${isActive ? 'font-medium' : ''}`}>{name}</span>
                        </div>

                        <div className="flex items-center justify-center w-5 h-5 flex-shrink-0 z-10">
                            {isUnsaved ? (
                                <div className="w-2 h-2 rounded-full bg-[var(--color-accent)] group-hover:hidden shadow-[0_0_8px_rgba(0,194,255,0.6)]" />
                            ) : null}

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onCloseFile(file);
                                }}
                                className={`
                  p-0.5 rounded-md hover:bg-[#333] hover:text-white transition-colors
                  ${isUnsaved ? 'hidden group-hover:block' : 'opacity-0 group-hover:opacity-100'}
                  ${isActive ? 'opacity-100 text-[#888]' : ''}
                `}
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
