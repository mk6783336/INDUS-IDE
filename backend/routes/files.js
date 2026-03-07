const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const PROJECTS_PATH = process.env.PROJECTS_PATH || './projects';

// Read file
router.get('/:projectId/*filePath', (req, res) => {
    try {
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            req.params.filePath
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            const entries = fs.readdirSync(filePath, { withFileTypes: true }).map(e => ({
                name: e.name,
                type: e.isDirectory() ? 'folder' : 'file',
                path: path.join(req.params.filePath, e.name).replace(/\\/g, '/'),
            }));
            return res.json({ entries });
        }

        const content = fs.readFileSync(filePath, 'utf-8');
        res.json({ content, path: req.params.filePath });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// List all files in project
router.get('/:projectId', (req, res) => {
    try {
        const projectDir = path.join(PROJECTS_PATH, req.user.id, req.params.projectId);
        if (!fs.existsSync(projectDir)) {
            return res.status(404).json({ error: 'Project not found' });
        }

        const tree = buildTree(projectDir, '');
        res.json({ tree });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Write file
router.post('/:projectId/*filePath', (req, res, next) => {
    // skip our specific actions to fallthrough to other routes if matched
    if (req.params.filePath === 'mkdir' || req.params.filePath === 'rename' || req.params.filePath === 'delete' || req.params.filePath === 'create') return next();
    try {
        const { content } = req.body;
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            req.params.filePath
        );

        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, content || '', 'utf-8');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create file explicitly (matches user request)
router.post('/:projectId/create', (req, res) => {
    try {
        const { path: reqPath, content } = req.body;
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            reqPath
        );
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, content || '', 'utf-8');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mkdir (matches user request)
router.post('/:projectId/mkdir', (req, res) => {
    try {
        const { path: reqPath } = req.body;
        const folderPath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            reqPath
        );
        fs.mkdirSync(folderPath, { recursive: true });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Rename (matches user request)
router.put('/:projectId/rename', (req, res) => {
    try {
        const { oldPath, newPath } = req.body;
        const basePath = path.join(PROJECTS_PATH, req.user.id, req.params.projectId);
        fs.renameSync(
            path.join(basePath, oldPath),
            path.join(basePath, newPath)
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Write file (matching PUT /api/files/:projectId/write as requested)
router.put('/:projectId/write', (req, res) => {
    try {
        const { path: reqPath, content } = req.body;
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            reqPath
        );
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, content || '', 'utf-8');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete file (matches user request)
router.delete('/:projectId/delete', (req, res) => {
    try {
        const { path: reqPath } = req.body;
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            reqPath
        );

        if (fs.existsSync(filePath)) {
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                fs.rmSync(filePath, { recursive: true, force: true });
            } else {
                fs.unlinkSync(filePath);
            }
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Legacy fallback Delete file via URL path
router.delete('/:projectId/*filePath', (req, res) => {
    try {
        const filePath = path.join(
            PROJECTS_PATH, req.user.id, req.params.projectId,
            req.params.filePath
        );

        if (fs.existsSync(filePath)) {
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                fs.rmSync(filePath, { recursive: true, force: true });
            } else {
                fs.unlinkSync(filePath);
            }
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

function buildTree(dir, relativePath) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries
        .filter(e => !e.name.startsWith('.indus'))
        .map(e => {
            const entryPath = path.join(relativePath, e.name).replace(/\\/g, '/');
            if (e.isDirectory()) {
                return {
                    name: e.name,
                    type: 'folder',
                    path: entryPath,
                    children: buildTree(path.join(dir, e.name), entryPath),
                };
            }
            return { name: e.name, type: 'file', path: entryPath };
        });
}

module.exports = router;
