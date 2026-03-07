const { Server } = require('socket.io');

function setupTerminal(server) {
    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            credentials: true,
        },
        path: '/ws/',
    });

    io.on('connection', async (socket) => {
        const { projectId, token } = socket.handshake.query;
        console.log(`Terminal connected: project=${projectId}`);

        // In production: verify JWT token and get user
        // const user = await verifyToken(token);
        // if (!user) return socket.disconnect();

        // In production: spawn pty inside Docker container
        // const shell = pty.spawn('docker', [
        //   'exec', '-it', `indus-${projectId}`, '/bin/bash'
        // ], { name: 'xterm-256color', cols: 80, rows: 24 });

        // For now: echo mode for development
        let buffer = '';

        socket.on('input', (data) => {
            // In production: shell.write(data)
            // For dev: echo back to client
            if (data === '\r') {
                socket.emit('output', '\r\n');
                if (buffer.trim()) {
                    processCommand(socket, buffer.trim());
                }
                buffer = '';
                socket.emit('output', '\x1b[38;2;0;230;118m❯\x1b[0m ');
            } else if (data === '\x7f') {
                // Backspace
                if (buffer.length > 0) {
                    buffer = buffer.slice(0, -1);
                    socket.emit('output', '\b \b');
                }
            } else if (data === '\x03') {
                // Ctrl+C
                buffer = '';
                socket.emit('output', '^C\r\n\x1b[38;2;0;230;118m❯\x1b[0m ');
            } else {
                buffer += data;
                socket.emit('output', data);
            }
        });

        socket.on('resize', ({ cols, rows }) => {
            // In production: shell.resize(cols, rows)
            console.log(`Terminal resize: ${cols}x${rows}`);
        });

        socket.on('disconnect', () => {
            console.log(`Terminal disconnected: project=${projectId}`);
            // In production: shell.kill()
        });
    });
}

function processCommand(socket, cmd) {
    const responses = {
        'ls': '\x1b[38;2;0;194;255mindex.js  package.json  README.md  src/\x1b[0m\r\n',
        'pwd': '/workspace\r\n',
        'whoami': 'indus-user\r\n',
        'node --version': 'v20.11.0\r\n',
        'python --version': 'Python 3.11.7\r\n',
        'npm --version': '10.2.4\r\n',
        'help': '\x1b[38;2;0;194;255mIndus IDE Terminal\x1b[0m\r\nAvailable in production: full bash shell inside Docker container\r\nAll commands available: ls, cd, npm, node, python, git, etc.\r\n',
        'clear': '\x1b[2J\x1b[H',
    };

    if (responses[cmd]) {
        socket.emit('output', responses[cmd]);
    } else if (cmd.startsWith('echo ')) {
        socket.emit('output', cmd.slice(5) + '\r\n');
    } else {
        socket.emit('output', `\x1b[38;2;136;136;136m[dev mode] Command: ${cmd}\x1b[0m\r\n`);
        socket.emit('output', `\x1b[38;2;136;136;136mFull terminal available in production with Docker\x1b[0m\r\n`);
    }
}

module.exports = { setupTerminal };
