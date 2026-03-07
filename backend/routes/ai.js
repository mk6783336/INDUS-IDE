const express = require('express');
const router = express.Router();

// Ollama models configuration — all free, all local
const MODELS = {
    qwen: {
        id: 'qwen2.5-coder:7b',
        label: 'Qwen Coder',
        description: 'Fast coding assistant',
    },
    deepseek: {
        id: 'deepseek-coder-v2:lite',
        label: 'DeepSeek Coder',
        description: 'Smart code analysis',
    },
    codestral: {
        id: 'codestral',
        label: 'Codestral',
        description: 'Purpose-built for code',
    },
    llama: {
        id: 'llama3.1:8b',
        label: 'Llama 3.1',
        description: 'General purpose',
    },
};

// List available models
router.get('/models', (req, res) => {
    res.json({
        free: Object.entries(MODELS).map(([key, model]) => ({
            key,
            ...model,
        })),
        pro: [
            { key: 'claude-sonnet', label: 'Claude Sonnet 4.6', locked: true },
            { key: 'gemini-pro', label: 'Gemini 2.5 Pro', locked: true },
            { key: 'claude-opus', label: 'Claude Opus 4.6', locked: true },
            { key: 'gpt4o', label: 'GPT-4o', locked: true },
        ],
    });
});

// AI chat — streams response from Ollama
router.post('/ask', async (req, res) => {
    const { message, code, language, model = 'qwen' } = req.body;

    // Get Ollama model ID
    const ollamaModel = MODELS[model]?.id || MODELS.qwen.id;
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';

    const systemPrompt = `You are an expert coding assistant inside Indus IDE.
Current file language: ${language || 'unknown'}.
Help the developer with their code. Be concise and direct.
Always provide working code examples when applicable.
Format code blocks with proper syntax highlighting.`;

    const userMessage = code
        ? `${message}\n\nCurrent code:\n\`\`\`${language || ''}\n${code}\n\`\`\``
        : message;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
        const response = await fetch(`${ollamaUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: ollamaModel,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage },
                ],
                stream: true,
            }),
        });

        if (!response.ok) {
            res.write(`data: ${JSON.stringify({ error: `Ollama error: ${response.status}. Is Ollama running?` })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter((l) => l.trim());

            for (const line of lines) {
                try {
                    const parsed = JSON.parse(line);
                    const text = parsed.message?.content || '';
                    if (text) {
                        res.write(`data: ${JSON.stringify({ text })}\n\n`);
                    }
                    if (parsed.done) {
                        res.write('data: [DONE]\n\n');
                    }
                } catch (e) {
                    // Skip unparseable lines
                }
            }
        }

        res.end();
    } catch (err) {
        console.error('AI request failed:', err.message);
        res.write(`data: ${JSON.stringify({ error: 'Failed to connect to Ollama. Make sure it is running on ' + ollamaUrl })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
    }
});

module.exports = router;
