const fs = require('fs');
const path = require('path');

const PROJECTS_PATH = process.env.PROJECTS_PATH || './projects';

function getUserProjectPath(userId, projectId) {
    return path.join(PROJECTS_PATH, userId, projectId);
}

function readFile(userId, projectId, filePath) {
    const fullPath = path.join(getUserProjectPath(userId, projectId), filePath);
    if (!fs.existsSync(fullPath)) return null;
    return fs.readFileSync(fullPath, 'utf-8');
}

function writeFile(userId, projectId, filePath, content) {
    const fullPath = path.join(getUserProjectPath(userId, projectId), filePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf-8');
}

function deleteFile(userId, projectId, filePath) {
    const fullPath = path.join(getUserProjectPath(userId, projectId), filePath);
    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
    }
}

function listFiles(userId, projectId, dirPath = '') {
    const fullPath = path.join(getUserProjectPath(userId, projectId), dirPath);
    if (!fs.existsSync(fullPath)) return [];

    return fs.readdirSync(fullPath, { withFileTypes: true }).map(entry => ({
        name: entry.name,
        type: entry.isDirectory() ? 'folder' : 'file',
        path: path.join(dirPath, entry.name).replace(/\\/g, '/'),
    }));
}

function createDirectory(userId, projectId, dirPath) {
    const fullPath = path.join(getUserProjectPath(userId, projectId), dirPath);
    fs.mkdirSync(fullPath, { recursive: true });
}

module.exports = {
    getUserProjectPath,
    readFile,
    writeFile,
    deleteFile,
    listFiles,
    createDirectory,
};
