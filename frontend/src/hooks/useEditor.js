import { useState, useCallback, useRef } from 'react';
import { apiGet, apiPut } from '../lib/api';

const LANG_MAP = {
    js: 'javascript', jsx: 'javascript',
    ts: 'typescript', tsx: 'typescript',
    py: 'python', html: 'html', css: 'css',
    json: 'json', md: 'markdown', go: 'go'
};

function getLanguage(filename) {
    const ext = filename?.split('.').pop()?.toLowerCase();
    return LANG_MAP[ext] || 'plaintext';
}

const DEFAULT_FILES = {
    'index.js': {
        name: 'index.js',
        path: 'index.js',
        language: 'javascript',
        content: '// Welcome to Indus IDE ⚡\nconsole.log("Hello, World!");\n',
    },
};

export function useEditor(projectId) {
    const [files, setFiles] = useState({});
    const [openFiles, setOpenFiles] = useState([]);
    const [activeFile, setActiveFile] = useState(null);
    const [unsaved, setUnsaved] = useState(new Set());
    const saveTimerRef = useRef({});

    const openFile = useCallback(async (path) => {
        let fileContent = '';
        let lang = getLanguage(path);

        if (!files[path]) {
            try {
                const res = await apiGet(`/files/${projectId}/${path}`);
                if (res.content !== undefined) {
                    fileContent = res.content;
                }
            } catch (err) {
                console.error("Failed to load file", err);
                return; // don't open if fails
            }
            setFiles(prev => ({
                ...prev,
                [path]: { name: path.split('/').pop(), path, language: lang, content: fileContent }
            }));
        }

        setOpenFiles(prev => {
            if (prev.includes(path)) return prev;
            if (prev.length >= 5) {
                const next = [...prev];
                next.shift(); // remove oldest
                return [...next, path];
            }
            return [...prev, path];
        });
        setActiveFile(path);
    }, [files, projectId]);

    const closeFile = useCallback((path) => {
        setOpenFiles((prev) => prev.filter((f) => f !== path));
        if (activeFile === path) {
            setActiveFile((prev) => {
                const remaining = openFiles.filter((f) => f !== path);
                return remaining.length > 0 ? remaining[remaining.length - 1] : null;
            });
        }
    }, [activeFile, openFiles]);

    const updateFileContent = useCallback((path, content) => {
        setFiles((prev) => ({
            ...prev,
            [path]: { ...prev[path], content },
        }));
        setUnsaved((prev) => new Set([...prev, path]));
    }, []);

    const markSaved = useCallback(async (path, currentContent) => {
        setUnsaved((prev) => {
            const next = new Set(prev);
            next.delete(path);
            return next;
        });

        // Push to backend
        try {
            await apiPut(`/files/${projectId}/write`, {
                path,
                content: currentContent !== undefined ? currentContent : files[path]?.content
            });
        } catch (err) {
            console.error("Failed to save", err);
        }
    }, [files, projectId]);

    const addFile = useCallback((path, language = 'plaintext', content = '') => {
        const name = path.split('/').pop();
        setFiles((prev) => ({
            ...prev,
            [path]: { name, path, language, content },
        }));
        openFile(path);
    }, [openFile]);

    const deleteFile = useCallback((path) => {
        setFiles((prev) => {
            const next = { ...prev };
            delete next[path];
            return next;
        });
        closeFile(path);
    }, [closeFile]);

    return {
        files,
        openFiles,
        activeFile,
        unsaved,
        openFile,
        closeFile,
        updateFileContent,
        markSaved,
        addFile,
        deleteFile,
        setFiles,
    };
}
