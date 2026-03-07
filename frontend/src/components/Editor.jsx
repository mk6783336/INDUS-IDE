import { useRef, useCallback } from 'react';
import MonacoEditor from '@monaco-editor/react';

const LANG_MAP = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown',
    go: 'go',
    rs: 'rust',
    php: 'php',
    yaml: 'yaml',
    yml: 'yaml',
};

function getLanguage(filename) {
    const ext = filename?.split('.').pop()?.toLowerCase();
    return LANG_MAP[ext] || 'plaintext';
}

export default function Editor({ activeFile, files, onContentChange, onCursorChange }) {
    const editorRef = useRef(null);
    const saveTimerRef = useRef(null);

    const file = activeFile ? files[activeFile] : null;

    const handleMount = useCallback((editor) => {
        editorRef.current = editor;
        editor.focus();
        editor.onDidChangeCursorPosition((e) => {
            onCursorChange?.({ line: e.position.lineNumber, col: e.position.column });
        });
    }, [onCursorChange]);

    const handleChange = useCallback(
        (value) => {
            if (!activeFile) return;
            onContentChange?.(activeFile, value || '');

            // Auto-save after 2s of inactivity
            clearTimeout(saveTimerRef.current[activeFile]);
            saveTimerRef.current[activeFile] = setTimeout(() => {
                // The `markSaved` func passed from useEditor saves to backend
            }, 2000);
        },
        [activeFile, onContentChange]
    );

    if (!file) {
        return (
            <div className="h-full flex items-center justify-center bg-[var(--color-bg)]">
                <div className="text-center">
                    <span className="text-4xl mb-4 block">🌊</span>
                    <p className="text-sm text-[var(--color-text-muted)]">
                        Open a file from the explorer to start editing
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full w-full">
            <MonacoEditor
                height="100%"
                language={getLanguage(file.name)}
                value={file.content}
                theme="vs-dark"
                onChange={handleChange}
                onMount={handleMount}
                options={{
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    fontLigatures: true,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    renderWhitespace: 'selection',
                    cursorBlinking: 'smooth',
                    cursorSmoothCaretAnimation: 'on',
                    smoothScrolling: true,
                    padding: { top: 12 },
                    lineNumbers: 'on',
                    lineNumbersMinChars: 3,
                    glyphMargin: false,
                    folding: true,
                    wordWrap: 'on',
                    automaticLayout: true,
                    bracketPairColorization: { enabled: true },
                    guides: { bracketPairs: true },
                    suggest: { showIcons: true },
                    tabSize: 2,
                    formatOnPaste: true,
                    autoClosingBrackets: 'always',
                }}
            />
        </div>
    );
}
