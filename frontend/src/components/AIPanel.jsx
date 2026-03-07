import { useState, useRef, useEffect } from 'react';
import { X, Send, Trash2, ChevronDown, Lock, Sparkles, Square } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const FREE_MODELS = [
    { id: 'qwen', label: 'Qwen Coder', emoji: '⚡', desc: 'Fast', ollamaId: 'qwen2.5-coder:7b' },
    { id: 'deepseek', label: 'DeepSeek Coder', emoji: '🧠', desc: 'Smart', ollamaId: 'deepseek-coder-v2:lite' },
    { id: 'codestral', label: 'Codestral', emoji: '💻', desc: 'Code', ollamaId: 'codestral' },
    { id: 'llama', label: 'Llama 3.1', emoji: '💬', desc: 'General', ollamaId: 'llama3.1:8b' },
];

const PRO_MODELS = [
    { id: 'claude-sonnet', label: 'Claude Sonnet 4.6', emoji: '🔥' },
    { id: 'gemini-pro', label: 'Gemini 2.5 Pro', emoji: '🔥' },
    { id: 'claude-opus', label: 'Claude Opus 4.6', emoji: '🔥' },
    { id: 'gpt4o', label: 'GPT-4o', emoji: '🔥' },
];

export default function AIPanel({
    messages,
    isStreaming,
    selectedModel,
    onSelectModel,
    onSend,
    onStop,
    onClear,
    onClose,
    activeFileContent = '',
}) {
    const [input, setInput] = useState('');
    const [showModels, setShowModels] = useState(false);
    const [useContext, setUseContext] = useState(true);
    const [showProToast, setShowProToast] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!input.trim() || isStreaming) return;
        onSend(input.trim(), useContext ? activeFileContent : '', '');
        setInput('');
    };

    const currentModel = FREE_MODELS.find((m) => m.id === selectedModel) || FREE_MODELS[0];

    const handleProClick = (model) => {
        setShowProToast(true);
        setTimeout(() => setShowProToast(false), 2500);
    };

    return (
        <div className="h-full flex flex-col bg-[var(--color-surface)] border-l border-[var(--color-border)] animate-slide-right">
            {/* Header */}
            <div className="flex items-center justify-between px-4 h-10 border-b border-[var(--color-border)] shrink-0">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
                    <span className="text-sm font-semibold">AI Assistant</span>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={onClear}
                        className="p-1 rounded hover:bg-[var(--color-surface-3)] transition-colors"
                        title="Clear chat"
                    >
                        <Trash2 className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1 rounded hover:bg-[var(--color-surface-3)] transition-colors"
                    >
                        <X className="w-4 h-4 text-[var(--color-text-muted)]" />
                    </button>
                </div>
            </div>

            {/* Model selector */}
            <div className="px-3 py-2 border-b border-[var(--color-border)] shrink-0">
                <div className="relative">
                    <button
                        onClick={() => setShowModels(!showModels)}
                        className="w-full flex items-center justify-between px-3 py-1.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg hover:border-[var(--color-accent)]/30 transition-colors"
                    >
                        <span>
                            {currentModel.emoji} {currentModel.label}
                            <span className="text-[var(--color-text-muted)] ml-1">— {currentModel.desc}</span>
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 text-[var(--color-text-muted)] transition-transform ${showModels ? 'rotate-180' : ''}`} />
                    </button>

                    {showModels && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-lg shadow-xl overflow-hidden z-10 animate-fade-in">
                            {/* Free tier */}
                            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[var(--color-accent)] font-semibold bg-[var(--color-accent)]/5">
                                Free — All Users
                            </div>
                            {FREE_MODELS.map((model) => (
                                <button
                                    key={model.id}
                                    onClick={() => {
                                        onSelectModel(model.id);
                                        setShowModels(false);
                                    }}
                                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${selectedModel === model.id
                                        ? 'bg-[var(--color-accent)]/10 text-white'
                                        : 'hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)]'
                                        }`}
                                >
                                    <span>{model.emoji}</span>
                                    <span className="flex-1 text-left">{model.label}</span>
                                    <span className="text-[10px] text-[var(--color-text-muted)]">{model.desc}</span>
                                </button>
                            ))}

                            {/* Pro tier */}
                            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[var(--color-warning)] font-semibold bg-[var(--color-warning)]/5 border-t border-[var(--color-border)]">
                                Pro — Coming Soon
                            </div>
                            {PRO_MODELS.map((model) => (
                                <button
                                    key={model.id}
                                    onClick={() => handleProClick(model)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-surface-3)] transition-colors cursor-not-allowed opacity-60"
                                >
                                    <span>{model.emoji}</span>
                                    <span className="flex-1 text-left">{model.label}</span>
                                    <Lock className="w-3 h-3" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Pro toast */}
            {showProToast && (
                <div className="mx-3 mt-2 px-3 py-2 bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/30 rounded-lg text-xs text-[var(--color-warning)] text-center animate-fade-in">
                    🔒 Coming Soon — Pro Plan
                </div>
            )}

            {/* Chat messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <Sparkles className="w-8 h-8 text-[var(--color-accent)]/30 mb-3" />
                        <p className="text-sm text-[var(--color-text-muted)] mb-1">Ask anything about your code</p>
                        <p className="text-xs text-[var(--color-text-muted)]">Using {currentModel.label}</p>
                    </div>
                )}

                {messages.map((msg, i) => (
                    <div
                        key={i}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] px-3 py-2 rounded-xl text-[13px] leading-relaxed ${msg.role === 'user'
                                ? 'bg-[var(--color-accent)]/15 text-white rounded-br-sm'
                                : 'bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] rounded-bl-sm'
                                }`}
                        >
                            {msg.role === 'assistant' ? (
                                <div className="prose prose-invert max-w-none text-xs leading-relaxed">
                                    {msg.content ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '');
                                                    return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            {...props}
                                                            style={vscDarkPlus}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            className="rounded-md my-2"
                                                        >
                                                            {String(children).replace(/\n$/, '')}
                                                        </SyntaxHighlighter>
                                                    ) : (
                                                        <code {...props} className="bg-black/30 rounded px-1">{children}</code>
                                                    );
                                                }
                                            }}
                                        >
                                            {msg.content}
                                        </ReactMarkdown>
                                    ) : (
                                        <span className="inline-block w-2 h-4 bg-[var(--color-accent)] ml-0.5" style={{ animation: 'typing-cursor 0.8s infinite' }} />
                                    )}
                                </div>
                            ) : (
                                <span>{msg.content}</span>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>

            {/* Input area */}
            <div className="p-3 border-t border-[var(--color-border)] shrink-0">
                {/* Context toggle */}
                <label className="flex items-center gap-2 mb-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={useContext}
                        onChange={(e) => setUseContext(e.target.checked)}
                        className="w-3 h-3 rounded accent-[var(--color-accent)]"
                    />
                    <span className="text-[11px] text-[var(--color-text-muted)]">Use current file as context</span>
                </label>

                <div className="flex items-end gap-2">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Ask AI anything..."
                        rows={1}
                        className="flex-1 px-3 py-2 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] transition-colors resize-none"
                    />
                    {isStreaming ? (
                        <button
                            onClick={onStop}
                            className="p-2 rounded-lg bg-[var(--color-danger)]/20 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/30 transition-colors shrink-0"
                        >
                            <Square className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="p-2 rounded-lg bg-[var(--color-accent)] text-black hover:brightness-110 transition-all disabled:opacity-30 shrink-0"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
