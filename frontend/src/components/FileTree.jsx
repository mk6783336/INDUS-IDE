import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronRight, ChevronDown, File as FileIcon, Folder as FolderIcon, Plus } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../lib/api';

const getFileColor = (filename) => {
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return '#F7DF1E';
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return '#3178C6';
    if (filename.endsWith('.py')) return '#3776AB';
    if (filename.endsWith('.json')) return '#00ADD8';
    if (filename.endsWith('.css')) return '#264DE4';
    if (filename.endsWith('.html')) return '#E34C26';
    if (filename.endsWith('.md')) return '#FFFFFF';
    return '#888888';
};

const TreeNode = ({ node, activeFile, onFileClick, onContextMenu }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isFile = node.type === 'file';
    const isActive = isFile && activeFile === node.path;

    const handleClick = (e) => {
        e.stopPropagation();
        if (isFile) {
            onFileClick(node.path);
        } else {
            setIsOpen(!isOpen);
        }
    };

    const handleContextMenu = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(e, node);
    };

    return (
        <div>
            <div
                onClick={handleClick}
                onContextMenu={handleContextMenu}
                className={`flex items-center py-1 cursor-pointer select-none transition-colors border-l-2
                    ${isActive ? 'bg-[#111111] border-[var(--color-accent)] text-white' : 'border-transparent text-[#AAAAAA] hover:bg-[#111111] hover:text-white'}
                `}
                style={{ paddingLeft: `${4 + (node.path.split('/').length - 1) * 12}px` }}
            >
                <div className="w-5 flex items-center justify-center text-[#666666]">
                    {!isFile && (isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
                </div>
                <div className="mr-1.5 flex items-center justify-center">
                    {isFile ? (
                        <FileIcon className="w-3.5 h-3.5" style={{ color: getFileColor(node.name) }} />
                    ) : (
                        <FolderIcon className="w-4 h-4 text-[#00C2FF] fill-[#00C2FF]/20" />
                    )}
                </div>
                <span className={`text-[13px] tracking-wide truncate ${isActive ? 'font-medium' : ''}`}>{node.name}</span>
            </div>
            {!isFile && isOpen && node.children && (
                <div>
                    {node.children.map(child => (
                        <TreeNode key={child.path} node={child} activeFile={activeFile} onFileClick={onFileClick} onContextMenu={onContextMenu} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default function FileTree({ activeFile, onFileClick }) {
    const { projectId } = useParams();
    const [tree, setTree] = useState([]);
    const [contextMenu, setContextMenu] = useState(null);
    const scrollRef = useRef(null);
    const hasAutoOpened = useRef(false);

    const loadTree = async () => {
        try {
            const res = await apiGet(`/files/${projectId}`);
            if (res.tree) {
                setTree(res.tree);
                if (!hasAutoOpened.current && !activeFile && res.tree.length > 0) {
                    hasAutoOpened.current = true;
                    const flatFiles = [];
                    const extractFiles = (nodes) => {
                        nodes.forEach(n => {
                            if (n.type === 'file') flatFiles.push(n);
                            if (n.children) extractFiles(n.children);
                        });
                    };
                    extractFiles(res.tree);

                    if (flatFiles.length > 0) {
                        const candidate = flatFiles.find(f => ['index.jsx', 'index.js', 'main.py', 'index.html', 'App.jsx', 'package.json'].includes(f.name)) || flatFiles[0];
                        onFileClick(candidate.path);
                    }
                }
            }
        } catch (err) {
            console.error('Failed to load tree:', err);
        }
    };

    useEffect(() => {
        if (projectId) loadTree();
    }, [projectId]);

    const handleContextMenu = (e, node) => {
        e.preventDefault();
        setContextMenu({
            x: e.pageX,
            y: e.pageY,
            node: node, // if null, implies root
        });
    };

    const closeContextMenu = () => setContextMenu(null);

    useEffect(() => {
        document.addEventListener('click', closeContextMenu);
        return () => document.removeEventListener('click', closeContextMenu);
    }, []);

    const performAction = async (action) => {
        const targetPath = contextMenu?.node?.path || '';
        const targetDir = contextMenu?.node?.type === 'file' ? targetPath.split('/').slice(0, -1).join('/') : targetPath;
        const prefix = targetDir ? `${targetDir}/` : '';

        try {
            if (action === 'new_file') {
                const name = window.prompt('Enter file name:');
                if (!name) return;
                await apiPost(`/files/${projectId}/create`, { path: prefix + name, content: '' });
                loadTree();
            } else if (action === 'new_folder') {
                const name = window.prompt('Enter folder name:');
                if (!name) return;
                await apiPost(`/files/${projectId}/mkdir`, { path: prefix + name });
                loadTree();
            } else if (action === 'rename' && contextMenu?.node) {
                const newName = window.prompt('Enter new name:', contextMenu.node.name);
                if (!newName || newName === contextMenu.node.name) return;
                const newPath = prefix + newName;
                await apiPut(`/files/${projectId}/rename`, { oldPath: contextMenu.node.path, newPath });
                loadTree();
            } else if (action === 'delete' && contextMenu?.node) {
                if (window.confirm(`Are you sure you want to delete ${contextMenu.node.name}?`)) {
                    await apiDelete(`/files/${projectId}/delete`, { path: contextMenu.node.path });
                    loadTree();
                }
            }
        } catch (err) {
            console.error('File action failed:', err);
            window.alert('Action failed: ' + err.message);
        }
    };

    return (
        <div className="h-full flex flex-col bg-[#050505] border-r border-[#111] relative select-none">
            <div
                className="px-5 py-3 text-[11px] font-bold tracking-widest text-[#666666] uppercase flex justify-between items-center cursor-context-menu"
                onContextMenu={(e) => handleContextMenu(e, null)}
            >
                <span>Explorer</span>
                <button onClick={(e) => { e.stopPropagation(); handleContextMenu(e, null); performAction('new_file'); }} className="hover:text-white transition-colors">
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto py-2"
                onContextMenu={(e) => handleContextMenu(e, null)}
            >
                {tree.map(node => (
                    <TreeNode
                        key={node.path}
                        node={node}
                        activeFile={activeFile}
                        onFileClick={onFileClick}
                        onContextMenu={handleContextMenu}
                    />
                ))}
                {tree.length === 0 && (
                    <div className="text-xs text-[#666] px-5 py-4 text-center">Empty project</div>
                )}
            </div>

            {contextMenu && (
                <div
                    className="fixed z-50 bg-[#0D0D0D] border border-white/10 rounded-lg shadow-xl py-1 text-sm text-white min-w-[160px]"
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                >
                    <button onClick={() => performAction('new_file')} className="w-full text-left px-4 py-1.5 hover:bg-white/10 transition-colors">New File</button>
                    <button onClick={() => performAction('new_folder')} className="w-full text-left px-4 py-1.5 hover:bg-white/10 transition-colors border-b border-white/10">New Folder</button>
                    {contextMenu.node && (
                        <>
                            <button onClick={() => performAction('rename')} className="w-full text-left px-4 py-1.5 hover:bg-white/10 transition-colors">Rename</button>
                            <button onClick={() => performAction('delete')} className="w-full text-left px-4 py-1.5 hover:bg-red-500/20 text-red-400 transition-colors">Delete</button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
