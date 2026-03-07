import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Cpu, Rocket, Settings, Box, Cloud, Sparkles, Layers, Lock, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Landing() {
    const navigate = useNavigate();
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState('');

    useEffect(() => {
        // Auto-redirect if already logged in via Supabase
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                localStorage.setItem('token', session.access_token);
                navigate('/dashboard');
            }
        };
        checkSession();
    }, [navigate]);

    const handleAuth = async (e) => {
        e.preventDefault();
        setAuthLoading(true);
        setAuthError('');

        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.session) {
                    localStorage.setItem('token', data.session.access_token);
                    navigate('/dashboard');
                }
            } else {
                const { data, error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                if (data.session) {
                    localStorage.setItem('token', data.session.access_token);
                    navigate('/dashboard');
                } else {
                    setAuthError('Check your email to verify your account.');
                }
            }
        } catch (err) {
            setAuthError(err.message);
        } finally {
            setAuthLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] font-sans selection:bg-[var(--color-accent)] selection:text-black">
            {/* GLOWING AMBIENT BACKGROUND */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[var(--color-accent)]/15 blur-[120px] animate-pulse-slow rounded-full" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-accent-2)]/15 blur-[120px] animate-pulse-slow rounded-full" style={{ animationDelay: '2s' }} />
            </div>

            {/* NAVBAR */}
            <nav
                className="fixed top-0 w-full z-50 border-b border-white/[0.05] transition-all"
                style={{
                    background: 'rgba(5, 5, 5, 0.6)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)'
                }}
            >
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
                        <span className="text-2xl text-[var(--color-accent)] group-hover:scale-110 transition-transform shadow-[0_0_10px_var(--color-accent)] rounded-full">🌊</span>
                        <span className="text-xl font-bold tracking-tight text-white">Indus</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-[var(--color-text-secondary)] text-sm font-medium">
                        <a href="#story" className="hover:text-white transition-colors">Philosophy</a>
                        <a href="#features" className="hover:text-white transition-colors">Features</a>
                        <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsAuthModalOpen(true)}
                            className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-white transition-colors"
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => { setIsLogin(false); setIsAuthModalOpen(true); }}
                            className="relative text-sm font-semibold px-5 py-2 overflow-hidden rounded-lg group"
                        >
                            <div className="absolute inset-0 bg-gradient-primary opacity-90 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:250%_250%,100%_100%] bg-[position:200%_0,0_0] bg-no-repeat transition-[background-position_0s_ease] duration-500 hover:bg-[position:-200%_0,0_0]" />
                            <span className="relative text-white flex items-center gap-2">
                                Start Coding <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section
                className="relative pt-[120px] pb-[100px] px-6 min-h-screen flex flex-col items-center justify-center z-10"
                style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(0,194,255,0.06) 0%, rgba(123,97,255,0.04) 50%, transparent 100%)' }}
            >
                <div className="relative z-10 flex flex-col items-center text-center animate-slide-up">
                    <div className="mb-8 px-4 py-1.5 rounded-full glass-button text-[var(--color-accent)] text-xs font-semibold tracking-wide shadow-[0_0_20px_rgba(0,194,255,0.15)] flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        Now in Beta — Free Forever
                    </div>

                    <h1 className="text-7xl md:text-[100px] font-extrabold tracking-tight leading-[1.05] mb-6 drop-shadow-2xl">
                        <span className="block text-white">Where Code</span>
                        <span className="block text-gradient-primary">Begins.</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-[var(--color-text-secondary)] max-w-2xl mb-12 font-medium leading-relaxed">
                        A real cloud IDE. Real terminal. Real AI.
                        <br className="hidden md:block" /> Deploy worldwide in 30 seconds.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                        <button
                            onClick={() => setIsAuthModalOpen(true)}
                            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-primary hover:scale-[1.02] shadow-[0_0_30px_rgba(0,194,255,0.3)] transition-all text-lg group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <span className="relative">Start Coding Free</span>
                        </button>
                        <button className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white glass-panel hover:bg-white/5 transition-all text-lg flex items-center justify-center gap-2">
                            <Layers className="w-5 h-5" /> View Architecture
                        </button>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] font-medium flex items-center gap-1.5 opacity-80">
                        <Lock className="w-3 h-3" /> No credit card required. Instantly boots a secure container.
                    </p>
                </div>

                {/* Floating Architect Mockup */}
                <div className="w-full max-w-6xl mt-[100px] relative z-20 perspective-1000">
                    <div className="w-full aspect-[16/10] sm:aspect-[21/9] rounded-2xl overflow-hidden glass-panel shadow-[0_30px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(0,194,255,0.2)] flex flex-col relative min-h-[500px] animate-float border-white/10 preserve-3d">
                        {/* Header */}
                        <div className="h-12 border-b border-white/5 bg-black/60 backdrop-blur-md flex items-center px-4 gap-2 shrink-0">
                            <div className="flex gap-2.5 ml-2">
                                <div className="w-3.5 h-3.5 rounded-full bg-[#FF5F56] shadow-sm" />
                                <div className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E] shadow-sm" />
                                <div className="w-3.5 h-3.5 rounded-full bg-[#27C93F] shadow-[0_0_10px_rgba(39,201,63,0.4)]" />
                            </div>
                            <div className="mx-auto flex items-center gap-2 bg-white/5 px-6 py-1.5 rounded-md border border-white/5 shadow-inner">
                                <Box className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                                <span className="text-xs text-[var(--color-text-secondary)] font-bold tracking-wide">server.js — 🌊 Indus</span>
                            </div>
                        </div>
                        {/* Split Pane */}
                        <div className="flex-1 flex font-mono text-sm overflow-hidden bg-[#020202]">
                            <div className="flex-[2] p-8 text-[var(--color-accent)]/90 leading-relaxed border-r border-white/5 relative overflow-hidden text-base">
                                <span className="text-[#C678DD]">const</span> express = require(<span className="text-[#98C379]">'express'</span>);<br />
                                <span className="text-[#C678DD]">const</span> app = express();<br /><br />

                                app.use(express.json());<br /><br />

                                <span className="text-[#5C6370] italic">// Our core API route</span><br />
                                app.get(<span className="text-[#98C379]">'/'</span>, (req, res) =&gt; {'{'}<br />
                                &nbsp;&nbsp;res.json({'{'}<br />
                                &nbsp;&nbsp;&nbsp;&nbsp;status: <span className="text-[#98C379]">'success'</span>,<br />
                                &nbsp;&nbsp;&nbsp;&nbsp;message: <span className="text-[#98C379]">'Hello from Indus 🌊'</span>,<br />
                                &nbsp;&nbsp;&nbsp;&nbsp;container: process.env.HOSTNAME<br />
                                &nbsp;&nbsp;{'}'});<br />
                                {'}'});<br /><br />

                                app.listen(<span className="text-[#D19A66]">3000</span>, () =&gt; {'{'}<br />
                                &nbsp;&nbsp;console.log(<span className="text-[#98C379]">'Server streaming on port 3000'</span>);<br />
                                {'}'});

                                {/* Simulated cursor glow */}
                                <div className="absolute w-[2px] h-5 bg-[var(--color-accent)] animate-pulse right-[40%] bottom-[20%] shadow-[0_0_10px_var(--color-accent)]" />
                            </div>
                            <div className="flex-1 p-6 bg-[#000000] flex flex-col justify-start text-[13px] overflow-hidden">
                                <div className="text-[var(--color-success)] mb-1">indus@container-x78:~$ git init</div>
                                <div className="text-white/60 mb-3">Initialized empty Git repository in /home/indus/project/.git/</div>
                                <div className="text-[var(--color-success)] mb-1">indus@container-x78:~$ npm install express cors</div>
                                <div className="text-white/50 mb-3 text-xs leading-5">
                                    fetch http://registry.npmjs.org/express<br />
                                    fetch http://registry.npmjs.org/cors<br />
                                    [+62 lines] added 62 packages in 1.2s
                                </div>
                                <div className="text-[var(--color-success)] mb-1">indus@container-x78:~$ npm run dev</div>
                                <div className="text-white/60 mb-1">&gt; indus-backend@1.0.0 dev</div>
                                <div className="text-[#61AFEF] mb-2 font-bold flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#61AFEF] animate-ping" />
                                    Server streaming on port 3000
                                </div>
                                <div className="text-[var(--color-success)] mt-2 flex items-center">indus@container-x78:~$ <span className="ml-2 w-2 h-4 bg-[var(--color-success)] inline-block animate-pulse" /></div>
                            </div>
                        </div>
                    </div>
                    <div className="absolute -inset-10 bg-gradient-primary opacity-[0.15] blur-[80px] -z-10 rounded-[40px]" />
                </div>
            </section>

            {/* PHILOSOPHY / STORY */}
            <section id="story" className="py-[150px] px-6 max-w-5xl mx-auto text-center relative z-10">
                <div className="glass-panel p-12 md:p-20 rounded-3xl animate-float-delayed">
                    <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-8 tracking-tight leading-tight">
                        We were tired of <span className="text-[var(--color-text-secondary)] line-through decoration-[var(--color-error)] decoration-4">toy sandboxes.</span>
                    </h2>
                    <p className="text-xl md:text-3xl text-[var(--color-text-secondary)] leading-relaxed font-medium mb-12">
                        Online IDEs break when you need databases. They break with complex packages. You hit a wall the moment your idea gets serious.
                    </p>

                    <div className="w-24 h-1 bg-gradient-primary mx-auto rounded-full mb-12" />

                    <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-8 tracking-tight">
                        So we built <span className="text-gradient-primary drop-shadow-[0_0_30px_rgba(0,194,255,0.4)]">Indus.</span>
                    </h2>
                    <p className="text-xl md:text-3xl text-[var(--color-text-secondary)] leading-relaxed font-medium mb-16">
                        Complete Linux isolation. Full root access. Raw unthrottled performance. An entire computer wrapped in glass, instantly available in your browser.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4 text-sm md:text-lg font-bold text-white/80">
                        <span className="glass-button px-6 py-3 rounded-xl flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full border-2 border-[var(--color-error)] relative"><div className="absolute inset-0 bg-[var(--color-error)] animate-ping rounded-full opacity-50" /></div> Ubuntu Root</span>
                        <span className="glass-button px-6 py-3 rounded-xl flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full border-2 border-[var(--color-warning)]" /> Port Forwarding</span>
                        <span className="glass-button px-6 py-3 rounded-xl flex items-center gap-3"><div className="w-2.5 h-2.5 rounded-full border-2 border-[var(--color-success)] shadow-[0_0_10px_var(--color-success)]" /> Persistent Storage</span>
                    </div>
                </div>
            </section>

            {/* AI SHOWCASE */}
            <section className="py-[120px] px-6 max-w-4xl mx-auto text-center relative z-10">
                <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-8 tracking-tight">
                    And we <span className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">made AI free.</span>
                </h2>
                <p className="text-xl md:text-2xl text-[var(--color-text-secondary)] leading-relaxed font-medium mb-12">
                    Instead of charging $20/month for an assistant, we integrated the world's best open-source models directly into the editor interface at zero cost.
                </p>
                <div className="flex justify-center gap-8 text-[var(--color-text-secondary)] font-bold text-lg md:text-xl">
                    <span className="hover:text-[var(--color-accent)] transition-colors cursor-pointer flex items-center gap-2"><Cpu className="w-6 h-6" /> Qwen Coder</span>
                    <span className="hover:text-[var(--color-accent)] transition-colors cursor-pointer flex items-center gap-2"><Cpu className="w-6 h-6" /> DeepSeek</span>
                    <span className="hover:text-[var(--color-accent)] transition-colors cursor-pointer flex items-center gap-2"><Cpu className="w-6 h-6" /> Codestral</span>
                </div>
            </section>

            {/* FEATURES SECTION */}
            <section id="features" className="py-[120px] px-6 max-w-7xl mx-auto border-t border-white/[0.05] relative z-10">
                <div className="text-center mb-24">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">Everything you need.</h2>
                    <p className="text-xl text-[var(--color-text-secondary)] font-medium">Because your tools shouldn't hold you back.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                        { icon: Terminal, title: "Real Terminal", desc: "Full bash access inside your isolated container." },
                        { icon: Cpu, title: "4 Free AI Models", desc: "Qwen, DeepSeek, Codestral, and Llama streaming directly to your editor." },
                        { icon: Rocket, title: "One-Click Deploy", desc: "Deploy your app globally to an indus.dev subdomain instantly." },
                        { icon: Settings, title: "Auto Install", desc: "We detect your package files and install dependencies automatically." },
                        { icon: Box, title: "Isolated Containers", desc: "Every project boots a fresh, secure Docker container." },
                        { icon: Cloud, title: "Real Infrastructure", desc: "Built for serious scale, performance, and reliability." },
                    ].map((feature, i) => (
                        <div key={i} className="group glass-panel p-10 rounded-2xl hover:border-[var(--color-accent)]/50 hover:bg-white/[0.02] transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(0,194,255,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--color-accent)]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <div className="w-14 h-14 rounded-xl bg-gradient-primary p-[1px] mb-8 group-hover:shadow-[0_0_20px_rgba(0,194,255,0.4)] transition-shadow">
                                <div className="w-full h-full bg-[#050505] rounded-xl flex items-center justify-center group-hover:bg-transparent transition-colors">
                                    <feature.icon className="w-6 h-6 text-[var(--color-accent)] group-hover:text-white transition-colors" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{feature.title}</h3>
                            <p className="text-[var(--color-text-secondary)] leading-relaxed text-lg">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* PRICING SECTION */}
            <section id="pricing" className="py-[120px] px-6 max-w-7xl mx-auto relative z-10 border-t border-white/[0.05]">
                <div className="text-center mb-24">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">Simple pricing.</h2>
                    <p className="text-xl text-[var(--color-text-secondary)] font-medium">Start free. Scale as you grow.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 items-center">
                    {[
                        { name: "Free", price: "0", desc: "For individuals", features: ["1 Project", "4 Free AI Models", "Shared Container", "Community Support"] },
                        { name: "Starter", price: "499", desc: "For hobbyists", features: ["5 Projects", "Fast AI Models", "Dedicated CPU", "Email Support"] },
                        { name: "Pro", price: "1,499", popular: true, desc: "For professionals", features: ["Unlimited Projects", "Claude & Gemini", "4GB RAM Container", "Priority Support"] },
                        { name: "Team", price: "4,999", desc: "For organizations", features: ["Everything in Pro", "Team Workspaces", "16GB RAM Container", "24/7 Support"] },
                    ].map((tier, i) => (
                        <div key={i} className={`relative rounded-3xl ${tier.popular ? 'p-[2px] bg-gradient-primary scale-105 z-20 shadow-[0_0_60px_rgba(0,194,255,0.25)]' : 'glass-panel'} flex flex-col h-full transition-transform hover:-translate-y-2 duration-300`}>
                            {tier.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-6 py-1.5 bg-gradient-primary rounded-full text-xs font-bold text-white tracking-widest uppercase shadow-[0_0_20px_rgba(0,194,255,0.5)] z-20 flex items-center gap-2">
                                    <Sparkles className="w-3.5 h-3.5" /> Most Popular
                                </div>
                            )}

                            <div className={`p-10 rounded-[22px] flex flex-col h-full ${tier.popular ? 'bg-[#0A0A0A]' : ''}`}>
                                <h3 className="text-2xl font-bold text-white mb-2">{tier.name}</h3>
                                <p className="text-sm text-[var(--color-text-secondary)] mb-8 font-medium">{tier.desc}</p>

                                <div className="mb-10 flex items-baseline gap-2">
                                    <span className="text-5xl font-extrabold text-white tracking-tight">Rs {tier.price}</span>
                                    <span className="text-[var(--color-text-secondary)] font-medium">/mo</span>
                                </div>

                                <ul className="space-y-5 mb-10 flex-1">
                                    {tier.features.map((feat, j) => (
                                        <li key={j} className="flex items-center gap-4 text-[15px] font-medium text-[var(--color-text-secondary)]">
                                            <div className="w-6 h-6 rounded-full bg-gradient-primary/20 flex items-center justify-center shrink-0">
                                                <svg className="w-4 h-4 text-[var(--color-accent)]" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <span className={tier.popular ? 'text-white/90' : ''}>{feat}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${tier.popular ? 'bg-gradient-primary text-white hover:shadow-[0_0_25px_rgba(0,194,255,0.4)] hover:brightness-110' : 'bg-white/5 text-white hover:bg-white/10'}`}>
                                    Get Started
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-white/5 bg-[#020202] py-16 px-6 relative z-10">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl text-[var(--color-accent)]">🌊</span>
                        <span className="text-2xl font-bold tracking-tight text-white">Indus</span>
                    </div>
                    <div className="flex gap-8 text-sm font-medium text-[var(--color-text-secondary)]">
                        <a href="#" className="hover:text-white hover:drop-shadow-[0_0_10px_white] transition-all">Privacy</a>
                        <a href="#" className="hover:text-white hover:drop-shadow-[0_0_10px_white] transition-all">Terms</a>
                        <a href="#" className="hover:text-white hover:drop-shadow-[0_0_10px_white] transition-all">Twitter</a>
                        <a href="#" className="hover:text-white hover:drop-shadow-[0_0_10px_white] transition-all">GitHub</a>
                    </div>
                    <div className="text-sm font-bold text-gradient-primary tracking-wide">
                        Where Code Begins.
                    </div>
                </div>
            </footer>

            {/* AUTH MODAL */}
            {isAuthModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in px-4">
                    <div className="w-full max-w-sm bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.8)] overflow-hidden animate-slide-up relative">
                        <div className="absolute inset-0 bg-gradient-primary opacity-[0.02] pointer-events-none" />

                        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 relative z-10">
                            <h2 className="text-xl font-bold text-white tracking-tight">
                                {isLogin ? 'Sign In to Indus' : 'Create an Account'}
                            </h2>
                            <button onClick={() => setIsAuthModalOpen(false)} className="text-[var(--color-text-secondary)] hover:text-white p-1 rounded-md transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAuth} className="p-6 relative z-10 flex flex-col gap-4">
                            {authError && (
                                <div className="p-3 bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 rounded-lg text-xs text-[var(--color-error)] text-center">
                                    {authError}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-white/50 mb-1.5 uppercase tracking-wider">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all text-sm placeholder-white/20"
                                    placeholder="elon@mars.com"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-white/50 mb-1.5 uppercase tracking-wider">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all text-sm placeholder-white/20"
                                    placeholder="••••••••"
                                    minLength={6}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={authLoading || !email || !password}
                                className="mt-2 w-full py-3 rounded-xl font-bold text-white bg-gradient-primary hover:brightness-110 shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {authLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                                {isLogin ? 'Sign In' : 'Sign Up'}
                            </button>

                            <div className="text-center mt-2 text-xs text-[var(--color-text-secondary)]">
                                {isLogin ? "Don't have an account? " : "Already have an account? "}
                                <button type="button" onClick={() => { setIsLogin(!isLogin); setAuthError(''); }} className="text-[var(--color-accent)] font-bold hover:underline">
                                    {isLogin ? 'Sign up' : 'Sign in'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
