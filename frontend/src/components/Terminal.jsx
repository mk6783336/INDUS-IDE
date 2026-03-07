import { useEffect, useRef } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { Terminal as Xterm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export default function Terminal({ socket, connected }) {
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const fitAddonRef = useRef(null);

    useEffect(() => {
        if (!terminalRef.current) return;

        // Premium Terminal Theme
        const term = new Xterm({
            theme: {
                background: '#000000',
                foreground: '#00FF88', // Success green requested
                cursor: '#00C2FF', // Indus accent color
                cursorAccent: '#000000',
                selectionBackground: 'rgba(0, 194, 255, 0.3)',
                black: '#000000',
                red: '#FF3366',
                green: '#00FF88',
                yellow: '#FFB000',
                blue: '#00C2FF',
                magenta: '#7B61FF',
                cyan: '#00C2FF',
                white: '#FFFFFF',
                brightBlack: '#666666',
            },
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontSize: 13,
            lineHeight: 1.4,
            cursorBlink: true,
            cursorStyle: 'block',
            disableStdin: !connected,
            rightClickSelectsWord: true,
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        term.open(terminalRef.current);
        fitAddon.fit();

        xtermRef.current = term;
        fitAddonRef.current = fitAddon;

        term.writeln('\x1b[38;2;0;194;255m🌊 Indus IDE Terminal\x1b[0m');
        if (!connected) {
            term.writeln('\x1b[38;2;102;102;102mConnecting to container...\x1b[0m');
        }

        const onData = term.onData((data) => {
            if (socket && connected) {
                socket.emit('input', data);
            }
        });

        const handleResize = () => {
            if (fitAddonRef.current && xtermRef.current) {
                fitAddonRef.current.fit();
                if (socket && connected) {
                    socket.emit('resize', {
                        cols: xtermRef.current.cols,
                        rows: xtermRef.current.rows
                    });
                }
            }
        };

        window.addEventListener('resize', handleResize);

        // Resize Observer for panel resizing
        const resizeObserver = new ResizeObserver(() => {
            requestAnimationFrame(() => handleResize());
        });
        resizeObserver.observe(terminalRef.current);

        return () => {
            onData.dispose();
            window.removeEventListener('resize', handleResize);
            resizeObserver.disconnect();
            term.dispose();
        };
    }, [connected, socket]);

    useEffect(() => {
        if (!socket || !xtermRef.current) return;

        const handleOutput = (data) => {
            xtermRef.current.write(data);
        };

        socket.on('output', handleOutput);
        return () => socket.off('output', handleOutput);
    }, [socket]);

    return (
        <div className="h-full flex flex-col bg-[#000000]">
            {/* Top Bar */}
            <div className="h-8 bg-[#0D0D0D] border-y border-[#1A1A1A] flex items-center justify-between px-4 select-none shrink-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#00FF88] uppercase tracking-wide">
                    <TerminalIcon className="w-3.5 h-3.5" />
                    Terminal
                </div>
                <div className="flex items-center gap-3 text-[10px] uppercase font-bold text-[#666666]">
                    <span>bash</span>
                    <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-[#00FF88] shadow-[0_0_8px_rgba(0,255,136,0.6)]' : 'bg-[#FF3366]'}`} />
                        {connected ? 'Connected' : 'Offline'}
                    </div>
                </div>
            </div>

            {/* Xterm Container */}
            <div className="flex-1 overflow-hidden p-2 relative" ref={terminalRef}>
                {!connected && (
                    <div className="absolute inset-0 bg-black/50 z-10 flex flex-col items-center justify-center backdrop-blur-[2px]">
                        <div className="text-[var(--color-accent)] animate-pulse-glow mb-2">🌊</div>
                        <p className="text-white text-xs font-medium">Booting container...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
