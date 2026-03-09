const BACKEND = import.meta.env.VITE_BACKEND_URL || 'https://mk6783336-indus.hf.space';

export async function apiGet(path) {
    const defaultPrefix = path.startsWith('/api') ? '' : '/api';
    const res = await fetch(`${BACKEND}${defaultPrefix}${path}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
    });
    return res.json();
}

export async function apiPost(path, body) {
    const defaultPrefix = path.startsWith('/api') ? '' : '/api';
    const res = await fetch(`${BACKEND}${defaultPrefix}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(body),
    });
    return res.json();
}

export async function apiDelete(path, body) {
    const options = {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
    };
    if (body) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }
    const defaultPrefix = path.startsWith('/api') ? '' : '/api';
    const res = await fetch(`${BACKEND}${defaultPrefix}${path}`, options);
    return res.json();
}

export async function apiPut(path, body) {
    const defaultPrefix = path.startsWith('/api') ? '' : '/api';
    const res = await fetch(`${BACKEND}${defaultPrefix}${path}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(body),
    });
    return res.json();
}

export function streamAI(body, onChunk, onDone) {
    const controller = new AbortController();

    fetch(`${BACKEND}/api/ai/ask`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
    }).then(async (res) => {
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let backbuffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            backbuffer += decoder.decode(value, { stream: true });
            const lines = backbuffer.split('\n');
            backbuffer = lines.pop(); // keep incomplete line

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed.startsWith('data: ')) continue;

                const data = trimmed.slice(6);
                if (data === '[DONE]') { onDone?.(); return; }

                try {
                    const parsed = JSON.parse(data);
                    if (parsed.text) onChunk(parsed.text);
                } catch {
                    // Wait for more chunks to parse gracefully
                }
            }
        }
        onDone?.();
    }).catch(() => { });

    return () => controller.abort();
}
