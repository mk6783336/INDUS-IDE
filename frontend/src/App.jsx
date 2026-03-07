import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import IDE from './pages/IDE';

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <div key={location.pathname} className="animate-page-transition w-full min-h-screen flex flex-col">
            <Routes location={location}>
                <Route path="/" element={<Landing />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/project/:projectId" element={<IDE />} />
            </Routes>
        </div>
    );
}

export default function App() {
    return (
        <Router>
            <div className="font-sans text-[var(--color-text)] antialiased relative max-w-[100vw] overflow-x-hidden">
                <AnimatedRoutes />

                {/* Creator Credit */}
                <div className="fixed bottom-4 right-4 z-50 text-[10px] text-white/30 hover:text-white/80 transition-colors pointer-events-none select-none bg-black/40 px-2 py-1 rounded backdrop-blur-sm">
                    Made by Mujahid Hazara University BS Bioinformatics
                </div>
            </div>
        </Router>
    );
}
