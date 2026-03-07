import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Folder, Settings, MoreVertical, Box } from 'lucide-react';
import { apiGet, apiPost } from '../lib/api';

const LANGUAGES = [
    { id: 'react', name: 'React', icon: 'React', color: '#00C2FF', gradientStyle: 'linear-gradient(135deg, #00C2FF, #0066FF)' },
    { id: 'python', name: 'Python', icon: 'Python', color: '#FFD700', gradientStyle: 'linear-gradient(135deg, #FFD700, #FF8C00)' },
    { id: 'node', name: 'Node.js', icon: 'Javascript', color: '#00FF88', gradientStyle: 'linear-gradient(135deg, #00FF88, #00AA44)' },
    { id: 'html', name: 'HTML/CSS', icon: 'HTML', color: '#FF6B35', gradientStyle: 'linear-gradient(135deg, #FF6B35, #FF4500)' },
    { id: 'typescript', name: 'TypeScript', icon: 'TypeScript', color: '#4A9EFF', gradientStyle: 'linear-gradient(135deg, #4A9EFF, #0066FF)' },
    { id: 'go', name: 'Go', icon: 'Go', color: '#00ADD8', gradientStyle: 'linear-gradient(135deg, #00ADD8, #0066FF)' },
];

export default function Dashboard() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectLang, setNewProjectLang] = useState('react');
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const { projects } = await apiGet('/projects');
            setProjects(projects || []);
        } catch (err) {
            console.error('Failed to load projects', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!newProjectName.trim() || isCreating) return;

        setIsCreating(true);
        try {
            const { project } = await apiPost('/projects', {
                name: newProjectName,
                language: newProjectLang
            });
            setIsModalOpen(false);
            setNewProjectName('');
            navigate(`/project/${project.id}`);
        } catch (err) {
            console.error('Failed to create project', err);
        } finally {
            setIsCreating(false);
        }
    };

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="h-screen flex bg-[var(--color-bg)] font-sans text-white overflow-hidden animate-fade-in">
            {/* SIDEBAR */}
            <div className="w-[220px] bg-[#050505] border-r border-white/5 flex flex-col flex-shrink-0 z-20 shadow-[5px_0_30px_rgba(0,0,0,0.5)]">
                <div className="h-16 flex items-center px-6 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => navigate('/')}>
                    <span className="text-xl text-[var(--color-accent)] mr-2 shadow-[0_0_10px_var(--color-accent)] rounded-full">🌊</span>
                    <span className="font-bold text-lg tracking-tight">Indus</span>
                </div>

                <div className="flex-1 py-6 px-4 flex flex-col gap-2">
                    <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/5 text-white font-medium border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.03)] cursor-default">
                        <Folder className="w-4 h-4 text-[var(--color-text-secondary)]" />
                        Projects
                    </button>
                    <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--color-text-secondary)] hover:text-white hover:bg-white/5 transition-all font-medium">
                        <Settings className="w-4 h-4" />
                        Settings
                    </button>
                </div>

                <div className="p-4 border-t border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-sm shadow-[0_0_10px_rgba(123,97,255,0.4)] ring-2 ring-black">
                            D
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold max-w-[100px] truncate">dev@indus.com</span>
                        </div>
                    </div>
                    <span className="text-[9px] bg-[var(--color-accent)]/10 text-[var(--color-accent)] border border-[var(--color-accent)]/30 font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm">Free</span>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-[#020202]">
                {/* Top bar */}
                <div className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-[#020202]/80 backdrop-blur-xl sticky top-0 z-10">
                    <h1 className="text-xl font-bold tracking-tight text-white/90">Your Projects</h1>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] group-focus-within:text-[var(--color-accent)] transition-colors" />
                            <input
                                type="text"
                                placeholder="Search projects..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-64 bg-[#0A0A0A] border border-white/10 rounded-full pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-[var(--color-accent)] transition-colors placeholder-[var(--color-text-muted)] focus:shadow-[0_0_15px_rgba(0,194,255,0.1)]"
                            />
                        </div>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 bg-gradient-primary hover:brightness-110 text-white px-5 py-2 text-sm font-bold rounded-lg shadow-[0_0_20px_rgba(0,194,255,0.25)] transition-all hover:scale-[1.02]"
                        >
                            <Plus className="w-4 h-4" />
                            New Project
                        </button>
                    </div>
                </div>

                {/* Scrollable grid area */}
                <div className="flex-1 overflow-y-auto p-8 relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGgxdjQwSDB6TTAgMGg0MHYxSDB6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIi8+Cjwvc3ZnPg==')] opacity-30 pointer-events-none" />

                    {isLoading ? (
                        <div className="h-full flex items-center justify-center relative z-10">
                            <div className="w-8 h-8 border-4 border-white/10 border-t-[var(--color-accent)] rounded-full animate-spin shadow-[0_0_15px_var(--color-accent)]" />
                        </div>
                    ) : filteredProjects.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto animate-fade-in relative z-10">
                            <div className="w-20 h-20 mb-6 rounded-2xl bg-[#0A0A0A] border border-white/10 flex items-center justify-center shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
                                <Plus className="w-8 h-8 text-[var(--color-text-secondary)]" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2 tracking-tight text-white/90">Create your first project</h2>
                            <p className="text-[var(--color-text-secondary)] mb-8 font-medium">Start building something amazing with a real terminal and integrated AI.</p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="w-full py-3.5 rounded-xl bg-gradient-primary text-white font-bold hover:shadow-[0_0_30px_rgba(0,194,255,0.4)] transition-all hover:-translate-y-1"
                            >
                                New Project
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-slide-up pb-12 relative z-10">
                            {filteredProjects.map(project => {
                                const langDef = LANGUAGES.find(l => l.id === project.language) || LANGUAGES[0];
                                return (
                                    <div
                                        key={project.id}
                                        className="group relative flex flex-col min-h-[220px] bg-[#0A0A0A] rounded-[14px] border border-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-[6px] hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)] cursor-pointer overflow-hidden"
                                        style={{ '--hover-color': langDef.color }}
                                        onClick={() => navigate(`/project/${project.id}`)}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-[var(--hover-color)] opacity-0 group-hover:opacity-[0.03] transition-opacity pointer-events-none" />

                                        {/* Top colored banner */}
                                        <div
                                            className="h-[60px] relative shrink-0 flex items-center justify-center isolate"
                                            style={{ background: langDef.gradientStyle }}
                                        >
                                            {/* Centered language Icon */}
                                            <div className="absolute -bottom-6 w-12 h-12 rounded-xl bg-[#050505] border border-white/10 shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 z-10">
                                                <Box className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                                            </div>
                                        </div>

                                        {/* Card Body */}
                                        <div className="flex-1 pt-10 px-5 pb-5 flex flex-col bg-[#0A0A0A]">
                                            <div className="flex-1 flex flex-col justify-center">
                                                <h3 className="text-[18px] font-bold text-white mb-2 truncate group-hover:text-[var(--hover-color)] transition-colors">{project.name}</h3>
                                                <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)] font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: langDef.color, color: langDef.color }} />
                                                        <span>{langDef.name}</span>
                                                    </div>
                                                    <span>{new Date(project.lastEdited || Date.now()).toLocaleDateString()}</span>
                                                </div>
                                            </div>

                                            {/* Bottom actions */}
                                            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                                                <button className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-success)] hover:text-white transition-colors group/btn">
                                                    Open IDE <span className="group-hover/btn:translate-x-1 transition-transform">→</span>
                                                </button>
                                                <button
                                                    className="p-1.5 text-[var(--color-text-secondary)] hover:text-white hover:bg-white/10 rounded-md transition-colors"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                    }}
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* NEW PROJECT MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4">
                    <div className="w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-slide-up">
                        <div className="absolute inset-0 bg-gradient-primary opacity-[0.02] pointer-events-none" />

                        <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between relative z-10 bg-[#050505]/50">
                            <h2 className="text-2xl font-bold text-white tracking-tight">New Project</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-[var(--color-text-secondary)] hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-lg transition-all">
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleCreateProject} className="flex-1 flex flex-col p-8 overflow-y-auto relative z-10">
                            {/* Project Name */}
                            <div className="mb-8">
                                <label className="block text-sm font-bold text-white/80 mb-2 uppercase tracking-wider">Project Name</label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    placeholder="e.g. cutting-edge-app"
                                    value={newProjectName}
                                    onChange={e => setNewProjectName(e.target.value)}
                                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-3.5 text-white focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all placeholder-[var(--color-text-muted)] font-medium text-lg shadow-inner"
                                />
                            </div>

                            {/* Language Grid */}
                            <div className="mb-8">
                                <label className="block text-sm font-bold text-white/80 mb-3 uppercase tracking-wider">Framework</label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {LANGUAGES.map(lang => (
                                        <button
                                            key={lang.id}
                                            type="button"
                                            onClick={() => setNewProjectLang(lang.id)}
                                            className={`relative flex flex-col items-center justify-center gap-3 p-5 rounded-xl border transition-all duration-200 overflow-hidden ${newProjectLang === lang.id
                                                ? 'border-transparent shadow-[0_10px_30px_rgba(0,0,0,0.5)] scale-[1.02]'
                                                : 'border-white/10 bg-[#0A0A0A] hover:border-white/20 hover:bg-[#111]'
                                                }`}
                                        >
                                            {newProjectLang === lang.id && (
                                                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: lang.gradientStyle }} />
                                            )}
                                            {newProjectLang === lang.id && (
                                                <div className="absolute inset-0 border-2 rounded-xl pointer-events-none" style={{ borderColor: lang.color }} />
                                            )}

                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${newProjectLang === lang.id ? 'bg-black/40 shadow-inner' : 'bg-white/5'}`}>
                                                <Box className="w-5 h-5" style={{ color: lang.color, filter: newProjectLang === lang.id ? `drop-shadow(0 0 8px ${lang.color})` : 'none' }} />
                                            </div>
                                            <span className={`text-sm font-bold ${newProjectLang === lang.id ? 'text-white' : 'text-[var(--color-text-secondary)]'}`}>
                                                {lang.name}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-8 flex justify-end gap-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-3 rounded-xl text-sm font-bold text-[var(--color-text-secondary)] hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating || !newProjectName.trim()}
                                    className="px-8 py-3 rounded-xl text-sm font-bold text-white bg-gradient-primary hover:brightness-110 hover:shadow-[0_0_20px_rgba(0,194,255,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                                >
                                    {isCreating ? 'Creating...' : 'Create Project →'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
