const { execInContainer } = require('./docker');

// Detect project type and auto-install dependencies
async function autoInstall(projectId, files) {
    const fileNames = files.map(f => f.name || f);

    try {
        // Node.js project
        if (fileNames.includes('package.json')) {
            console.log(`[${projectId}] Detected Node.js — running npm install`);
            await execInContainer(projectId, 'cd /workspace && npm install');
            return 'npm';
        }

        // Python project — requirements.txt
        if (fileNames.includes('requirements.txt')) {
            console.log(`[${projectId}] Detected Python (requirements.txt) — running pip install`);
            await execInContainer(projectId, 'cd /workspace && pip install -r requirements.txt');
            return 'pip';
        }

        // Python project — pyproject.toml
        if (fileNames.includes('pyproject.toml')) {
            console.log(`[${projectId}] Detected Python (pyproject.toml) — running pip install -e .`);
            await execInContainer(projectId, 'cd /workspace && pip install -e .');
            return 'pip';
        }

        // Go project
        if (fileNames.includes('go.mod')) {
            console.log(`[${projectId}] Detected Go — running go mod download`);
            await execInContainer(projectId, 'cd /workspace && go mod download');
            return 'go';
        }

        // Rust project
        if (fileNames.includes('Cargo.toml')) {
            console.log(`[${projectId}] Detected Rust — running cargo build`);
            await execInContainer(projectId, 'cd /workspace && cargo build');
            return 'cargo';
        }

        console.log(`[${projectId}] No recognized package manager detected`);
        return null;
    } catch (err) {
        console.error(`[${projectId}] Auto-install failed:`, err.message);
        return null;
    }
}

module.exports = { autoInstall };
