const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const PROJECTS_PATH = process.env.PROJECTS_PATH || './projects';

// List user's projects
router.get('/', (req, res) => {
    try {
        const userDir = path.join(PROJECTS_PATH, req.user.id);
        if (!fs.existsSync(userDir)) {
            return res.json({ projects: [] });
        }

        const dirs = fs.readdirSync(userDir, { withFileTypes: true })
            .filter(d => d.isDirectory())
            .map(d => {
                const metaPath = path.join(userDir, d.name, '.indus.json');
                let meta = { name: d.name, language: 'empty' };
                try {
                    meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
                } catch { }
                return {
                    id: d.name,
                    ...meta,
                    lastEdited: fs.statSync(path.join(userDir, d.name)).mtime.toISOString(),
                };
            });

        res.json({ projects: dirs });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create project
router.post('/', (req, res) => {
    try {
        const { name, language } = req.body;
        const projectId = `${Date.now()}-${name.replace(/[^a-z0-9-]/gi, '').toLowerCase()}`;
        const projectDir = path.join(PROJECTS_PATH, req.user.id, projectId);

        fs.mkdirSync(projectDir, { recursive: true });

        // Write project metadata
        const meta = { name, language, createdAt: new Date().toISOString() };
        fs.writeFileSync(path.join(projectDir, '.indus.json'), JSON.stringify(meta, null, 2));

        // Create starter files based on language
        createStarterFiles(projectDir, language);

        res.json({ project: { id: projectId, ...meta } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete project
router.delete('/:id', (req, res) => {
    try {
        const projectDir = path.join(PROJECTS_PATH, req.user.id, req.params.id);
        if (fs.existsSync(projectDir)) {
            fs.rmSync(projectDir, { recursive: true, force: true });
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Run project
router.post('/:id/run', async (req, res) => {
    try {
        // In full prod, this uses services/docker.js to start the container
        // const docker = require('../services/docker');
        // await docker.getOrCreateContainer(req.params.id, req.user.id, path.join(PROJECTS_PATH, req.user.id, req.params.id));

        // Mock success for local dev without Docker
        res.json({ success: true, message: 'Project container started' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Stop project
router.post('/:id/stop', async (req, res) => {
    try {
        // In full prod, this uses services/docker.js to stop
        // const docker = require('../services/docker');
        // await docker.stopContainer(req.params.id);

        // Mock success for local dev
        res.json({ success: true, message: 'Project container stopped' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

function createStarterFiles(dir, language) {
    switch (language) {
        case 'node':
            fs.writeFileSync(path.join(dir, 'index.js'), `console.log('⚡ Hello from Indus IDE!');\n`);
            fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
                name: 'my-project', version: '1.0.0',
                scripts: { start: 'node index.js', dev: 'nodemon index.js' },
            }, null, 2));
            break;
        case 'python':
            fs.writeFileSync(path.join(dir, 'main.py'), `print("⚡ Hello from Indus IDE!")\n`);
            break;
        case 'react':
            fs.writeFileSync(path.join(dir, 'index.jsx'), `import React from 'react';\nimport ReactDOM from 'react-dom/client';\n\nfunction App() {\n  return <h1>⚡ Built with Indus IDE</h1>;\n}\n\nReactDOM.createRoot(document.getElementById('root')).render(<App />);\n`);
            fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
                name: 'my-react-app', version: '1.0.0',
                scripts: { start: 'vite', build: 'vite build' },
                dependencies: { react: '^18.2.0', 'react-dom': '^18.2.0' },
                devDependencies: { vite: '^5.0.0', '@vitejs/plugin-react': '^4.0.0' },
            }, null, 2));
            break;
        case 'html':
            fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My App</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>⚡ Built with Indus IDE</h1>\n  <script src="app.js"></script>\n</body>\n</html>\n`);
            fs.writeFileSync(path.join(dir, 'style.css'), `body {\n  font-family: sans-serif;\n  background: #0a0a0a;\n  color: #fff;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n}\n`);
            fs.writeFileSync(path.join(dir, 'app.js'), `console.log('⚡ Hello from Indus IDE!');\n`);
            break;
        default:
            fs.writeFileSync(path.join(dir, 'README.md'), `# My Project\n\nBuilt with Indus IDE 🌊\n`);
    }
}

module.exports = router;
