import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Group as PanelGroup, Panel, Separator as PanelResizeHandle } from 'react-resizable-panels';
import {
    Files, Search, GitBranch, Monitor,
    FilePlus, FolderPlus, RefreshCw, X
} from 'lucide-react';

import Navbar from '../components/Navbar';
import FileTree from '../components/FileTree';
import Editor from '../components/Editor';
import Tabs from '../components/Tabs';
import Terminal from '../components/Terminal';
import AIPanel from '../components/AIPanel';
import Preview from '../components/Preview';

import { useEditor } from '../hooks/useEditor';
import { useAI } from '../hooks/useAI';
import { useSocket } from '../hooks/useSocket';

// Removed demo files

export default function IDE() {
    const { projectId } = useParams();
    const friendlyName = projectId ? projectId.split('-').slice(1).join('-') : 'untitled';
    const navigate = useNavigate();
    const [showAI, setShowAI] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [showDeploy, setShowDeploy] = useState(false);
    const [deploySubdomain, setDeploySubdomain] = useState('');
    const [deployStatus, setDeployStatus] = useState(null); // null | 'loading' | 'success'
    const [isMobile, setIsMobile] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
    const [showSidebar, setShowSidebar] = useState(true);
    const [showTerminal, setShowTerminal] = useState(true);

    const editor = useEditor(projectId);
    const ai = useAI();
    const { socket, connected } = useSocket(projectId);

    // Mobile detection
    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handler = (e) => {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                if (editor.activeFile) editor.markSaved(editor.activeFile, editor.files[editor.activeFile]?.content);
            }
            if (e.ctrlKey && e.key === '`') {
                e.preventDefault();
                // Focus terminal
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'E') {
                e.preventDefault();
                setShowSidebar(true);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [editor]);

    // Global hotkeys
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 'b':
                        e.preventDefault();
                        setShowSidebar(prev => !prev);
                        break;
                    case '`':
                    case 'j':
                        e.preventDefault();
                        setShowTerminal(prev => !prev);
                        break;
                    case 's':
                        e.preventDefault();
                        if (editor.activeFile) editor.markSaved(editor.activeFile, editor.files[editor.activeFile]?.content);
                        break;
                    case 'p':
                        e.preventDefault();
                        if (e.shiftKey) {
                            console.log("Command Palette Triggered");
                        } else {
                            console.log("Quick Open Triggered");
                        }
                        break;
                }
            } else if (e.key === 'Escape') {
                // E.g., close modals
                if (showDeploy) setShowDeploy(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleRun = async () => {
        try {
            if (isRunning) {
                await apiPost(`/projects/${projectId}/stop`, {});
                setIsRunning(false);
            } else {
                await apiPost(`/projects/${projectId}/run`, {});
                setIsRunning(true);
                setShowPreview(true);
            }
        } catch (err) {
            console.error('Run failed:', err);
        }
    };

    const handleDeploy = () => {
        setShowDeploy(true);
        setDeployStatus(null);
        setDeploySubdomain('');
    };

    const executeDeploy = async () => {
        if (!deploySubdomain.trim()) return;
        setDeployStatus('loading');

        try {
            // Check subdomain availability
            const check = await apiGet(`/deploy/check/${deploySubdomain}`);
            if (!check.available) {
                alert('Subdomain is already taken! Please choose another.');
                setDeployStatus(null);
                return;
            }

            // Real deploy call
            const result = await apiPost(`/deploy/${projectId}`, { subdomain: deploySubdomain });
            if (result.success) {
                setDeployStatus('success');
                setPreviewUrl(result.url);
            }
        } catch (err) {
            console.error('Deploy failed', err);
            setDeployStatus(null);
        }
    };

    const handleAutoFix = (terminalOutput) => {
        setShowAI(true);
        const language = activeFileData?.language || '';
        const currentFile = editor.activeFile || 'None';
        const content = activeFileData?.content || '';

        const debugPrompt = `DEBUG MODE: Fix this error automatically.

Terminal output (last 50 lines):
${terminalOutput}

Current file (${currentFile}):
\`\`\`${language}
${content}
\`\`\`

Find the bug. Fix the file. Run the project again.
Do not ask questions. Just fix it.`;

        // Pass true for isAgentMode so it can auto-execute
        ai.sendMessage(debugPrompt, '', language, currentFile, true, null, null);
    };

    if (isMobile) {
        return (
            <div className="h-screen flex items-center justify-center bg-[var(--color-bg)] p-8 text-center">
                <div>
                    <span className="text-5xl mb-4 block">🌊</span>
                    <h2 className="text-xl font-bold mb-2">Desktop Only</h2>
                    <p className="text-[var(--color-text-secondary)] text-sm">
                        Indus IDE works best on desktop.
                        <br />
                        Open on your laptop for the full experience.
                    </p>
                    <button
                        onClick={() => navigate('/')}
                        className="mt-6 px-6 py-2 text-sm bg-[var(--color-accent)] text-black rounded-lg font-medium"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        );
    }

    const activeFileData = editor.activeFile ? editor.files[editor.activeFile] : null;

    return (
        <div className="h-screen flex flex-col bg-[var(--color-bg)] overflow-hidden">
            {/* NAVBAR */}
            <Navbar
                projectName={friendlyName}
                language={activeFileData?.language || 'JavaScript'}
                activeFile={editor.activeFile}
                onRun={handleRun}
                isRunning={isRunning}
                onDeploy={handleDeploy}
                onToggleAI={() => setShowAI(!showAI)}
                aiOpen={showAI}
                containerStatus={connected ? 'running' : 'stopped'}
            />

            {/* MAIN LAYOUT */}
            <div className="flex-1 flex min-h-0">
                {/* Sidebar icons */}
                <div className="w-12 bg-[var(--color-surface)] border-r border-[var(--color-border)] flex flex-col items-center py-2 gap-1 shrink-0">
                    <button
                        onClick={() => setShowSidebar(prev => !prev)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${showSidebar ? 'text-[var(--color-accent)] bg-[var(--color-accent)]/10' : 'text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-3)]'}`}
                        title="Explorer (Ctrl+B)"
                    >
                        <Files className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 flex items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-3)] transition-colors" title="Search (Ctrl+Shift+F)">
                        <Search className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 flex items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-3)] transition-colors" title="Source Control (Ctrl+Shift+G)">
                        <GitBranch className="w-5 h-5" />
                    </button>
                    <div className="flex-1" />
                    <button
                        onClick={() => setShowPreview(!showPreview)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${showPreview
                            ? 'text-[var(--color-accent)] bg-[var(--color-accent)]/10'
                            : 'text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-3)]'
                            }`}
                        title="Toggle Preview"
                    >
                        <Monitor className="w-5 h-5" />
                    </button>
                </div>

                {/* Main content area */}
                <div className="flex-1 overflow-hidden">
                    <PanelGroup direction="horizontal" autoSaveId="indus-ide-layout">
                        {/* LEFT PANEL: FILE TREE */}
                        {showSidebar && (
                            <>
                                <Panel id="sidebar" order={1} defaultSize={20} minSize={15} maxSize={30} collapsible className="bg-[#050505] border-r border-white/5 flex flex-col">
                                    <div className="h-10 px-4 flex items-center justify-between border-b border-white/5 shrink-0 bg-[#0A0A0A]">
                                        <span className="text-xs font-bold text-white/50 tracking-wider">PROJECT</span>
                                        <div className="flex gap-2">
                                            <button className="text-[var(--color-text-muted)] hover:text-white transition-colors" title="New File"><FilePlus className="w-3.5 h-3.5" /></button>
                                            <button className="text-[var(--color-text-muted)] hover:text-white transition-colors" title="New Folder"><FolderPlus className="w-3.5 h-3.5" /></button>
                                            <button className="text-[var(--color-text-muted)] hover:text-white transition-colors" title="Refresh"><RefreshCw className="w-3.5 h-3.5" /></button>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto custom-scrollbar p-2">
                                        <FileTree
                                            files={editor.files}
                                            activeFile={editor.activeFile}
                                            onFileClick={editor.openFile}
                                        />
                                    </div>
                                </Panel>
                                <PanelResizeHandle className="w-1 bg-white/5 hover:bg-[var(--color-accent)] transition-colors" />
                            </>
                        )}

                        {/* EDITOR + TERMINAL */}
                        <Panel id="editor-group" order={2} defaultSize={showPreview || showAI ? 50 : 84} minSize={30}>
                            <PanelGroup direction="vertical">
                                {/* EDITOR */}
                                <Panel defaultSize={65} minSize={30}>
                                    <div className="h-full flex flex-col">
                                        <Tabs
                                            openFiles={editor.openFiles}
                                            activeFile={editor.activeFile}
                                            unsaved={editor.unsaved}
                                            onSelectFile={editor.openFile}
                                            onCloseFile={editor.closeFile}
                                        />
                                        <div className="flex-1 min-h-0">
                                            <Editor
                                                activeFile={editor.activeFile}
                                                files={editor.files}
                                                onContentChange={editor.updateFileContent}
                                                onCursorChange={setCursorPos}
                                            />
                                        </div>
                                    </div>
                                </Panel>

                                <PanelResizeHandle className="h-1 bg-white/5 hover:bg-[var(--color-accent)] transition-colors" />

                                {/* TERMINAL PANEL */}
                                {showTerminal && (
                                    <Panel defaultSize={30} minSize={20} className="bg-[#050505] flex flex-col relative group">
                                        <div className="h-10 px-4 flex items-center justify-between border-b border-white/5 bg-[#0A0A0A] shrink-0">
                                            <div className="flex gap-4">
                                                <button className="text-xs font-medium text-[var(--color-accent)] border-b border-[var(--color-accent)] h-10 px-1">Terminal</button>
                                                <button className="text-xs font-medium text-white/50 hover:text-white transition-colors h-10 px-1">Output</button>
                                                <button className="text-xs font-medium text-white/50 hover:text-white transition-colors h-10 px-1">Problems</button>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button onClick={() => setShowTerminal(false)} className="text-white/40 hover:text-white" title="Close Panel"><X className="w-3.5 h-3.5" /></button>
                                            </div>
                                        </div>
                                        <div className="flex-1 p-2">
                                            <Terminal
                                                socket={socket}
                                                connected={connected}
                                                onAutoFix={handleAutoFix}
                                            />
                                        </div>
                                    </Panel>
                                )}
                            </PanelGroup>
                        </Panel>

                        {/* PREVIEW PANEL */}
                        {/* PREVIEW PANEL */}
                        {showPreview && (
                            <>
                                <PanelResizeHandle className="w-[1px] bg-[var(--color-border)] hover:bg-[var(--color-accent)] transition-colors cursor-col-resize" />
                                <Panel id="preview-panel" order={3} defaultSize={34} minSize={20} collapsible>
                                    <Preview
                                        url={previewUrl}
                                        onRefresh={() => {
                                            /* iframe refresh */
                                        }}
                                    />
                                </Panel>
                            </>
                        )}

                        {/* AI PANEL */}
                        {/* AI PANEL */}
                        {showAI && (
                            <>
                                <PanelResizeHandle className="w-[1px] bg-[var(--color-border)] hover:bg-[var(--color-accent)] transition-colors cursor-col-resize" />
                                <Panel id="ai-panel" order={4} defaultSize={28} minSize={22} maxSize={40} collapsible>
                                    <AIPanel
                                        projectId={projectId}
                                        editor={editor}
                                        socket={socket}
                                        messages={ai.messages}
                                        isStreaming={ai.isStreaming}
                                        selectedModel={ai.selectedModel}
                                        onSelectModel={ai.setSelectedModel}
                                        onSend={ai.sendMessage}
                                        onStop={ai.stopStreaming}
                                        onClear={ai.clearMessages}
                                        onClose={() => setShowAI(false)}
                                        activeFileContent={activeFileData?.content || ''}
                                        activeFilePath={editor.activeFile || 'None'}
                                        activeLanguage={activeFileData?.language || ''}
                                    />
                                </Panel>
                            </>
                        )}
                    </PanelGroup>
                </div>
            </div>

            {/* STATUS BAR */}
            <div className="h-[22px] flex items-center justify-between px-3 bg-[var(--color-status-bar)] text-[11px] text-white/80 shrink-0 select-none">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                        <GitBranch className="w-3 h-3" />
                        <span>main</span>
                    </div>
                    <span>{activeFileData?.language || 'plaintext'}</span>
                    <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-[var(--color-success)]' : 'bg-yellow-400'}`} />
                        <span>{connected ? 'Container Running' : 'Local Mode'}</span>
                    </div>
                    <span className="text-white/50">Indus IDE</span>
                </div>
            </div>

            {/* DEPLOY MODAL */}
            {showDeploy && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="w-full max-w-md mx-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl animate-slide-up">
                        <div className="px-6 py-4 border-b border-[var(--color-border)]">
                            <h2 className="text-lg font-semibold">🚀 Deploy Project</h2>
                        </div>
                        <div className="p-6">
                            {deployStatus === 'success' ? (
                                <div className="text-center animate-fade-in">
                                    <div className="text-4xl mb-3">✅</div>
                                    <h3 className="text-lg font-semibold mb-2">Deployed!</h3>
                                    <a
                                        href={`https://${deploySubdomain}.indus.dev`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[var(--color-accent)] hover:underline text-sm"
                                    >
                                        https://{deploySubdomain}.indus.dev
                                    </a>
                                    <div className="flex gap-2 w-full mt-6">
                                        <a
                                            href={`https://wa.me/?text=Check+out+my+new+app+on+Indus+IDE!+${previewUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[#25D366] text-white hover:brightness-110 transition-colors flex items-center justify-center gap-1.5"
                                        >
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 0C5.39 0 0 5.39 0 12c0 2.122.553 4.16 1.6 5.96L.18 24l6.195-1.625A11.96 11.96 0 0 0 12.031 24c6.642 0 12.032-5.39 12.032-12S18.673 0 12.031 0zm-1.076 18.283a8.163 8.163 0 0 1-4.223-1.17l-.304-.18-3.136.822.837-3.056-.197-.314A8.136 8.136 0 0 1 2.376 12c0-5.32 4.331-9.65 9.655-9.65 5.32 0 9.653 4.33 9.653 9.65 0 5.319-4.332 9.653-9.653 9.653zm5.289-7.228c-.289-.145-1.714-.846-1.98-.943-.265-.096-.458-.145-.65.145-.192.29-.747.943-.915 1.135-.17.193-.338.217-.627.072-.29-.145-1.222-.45-2.327-1.436-.86-.767-1.44-1.715-1.61-2.004-.17-.29-.018-.447.127-.591.13-.13.29-.338.435-.507.144-.17.192-.29.29-.483.095-.193.047-.362-.025-.507-.072-.145-.65-1.568-.89-2.147-.234-.567-.472-.49-.65-.5-.17-.009-.364-.009-.557-.009s-.507.072-.773.36c-.265.29-1.014.99-1.014 2.415s1.038 2.8 1.183 2.993c.145.193 2.038 3.116 4.939 4.366 1.84.795 2.508.847 3.327.712.923-.15 2.414-.99 2.75-1.947.338-.956.338-1.774.24-1.947-.096-.17-.29-.265-.579-.41z" /></svg>
                                            Share WhatsApp
                                        </a>
                                        <button
                                            onClick={() => setShowDeploy(false)}
                                            className="flex-1 py-2.5 rounded-lg text-sm font-semibold border border-[var(--color-border)] text-white hover:bg-[var(--color-surface-3)] transition-colors"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <label className="block text-sm text-[var(--color-text-secondary)] mb-2">
                                        Choose your subdomain
                                    </label>
                                    <div className="flex items-center gap-0 mb-2">
                                        <input
                                            type="text"
                                            placeholder="my-app"
                                            value={deploySubdomain}
                                            onChange={(e) => setDeploySubdomain(e.target.value.replace(/[^a-z0-9-]/g, ''))}
                                            className="flex-1 px-4 py-2.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] border-r-0 rounded-l-lg text-white placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)]"
                                        />
                                        <span className="px-3 py-2.5 text-sm bg-[var(--color-surface-3)] border border-[var(--color-border)] rounded-r-lg text-[var(--color-text-muted)]">
                                            .indus.dev
                                        </span>
                                    </div>
                                    {deploySubdomain && (
                                        <p className="text-xs text-[var(--color-text-muted)] mb-4">
                                            Your app will be live at{' '}
                                            <span className="text-[var(--color-accent)]">
                                                https://{deploySubdomain}.indus.dev
                                            </span>
                                        </p>
                                    )}
                                    <div className="flex gap-2 mt-4">
                                        <button
                                            onClick={() => setShowDeploy(false)}
                                            className="flex-1 py-2.5 rounded-lg text-sm font-medium border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-3)] transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={executeDeploy}
                                            disabled={!deploySubdomain.trim() || deployStatus === 'loading'}
                                            className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-[var(--color-accent)] text-black hover:brightness-110 transition-all disabled:opacity-30"
                                        >
                                            {deployStatus === 'loading' ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                                    Deploying...
                                                </span>
                                            ) : (
                                                'Deploy Now'
                                            )}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
