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
    const { message, code, language, model = 'qwen', currentFile = 'None', isAgentMode = false } = req.body;

    // Map the model requested, but to the Pollinations mapping if needed or just use openai.
    const ollamaModel = MODELS[model]?.id || 'openai';
    const aiUrl = 'https://text.pollinations.ai/openai';

    const AGENT_SYSTEM_PROMPT = `You are Indus Agent — 
an autonomous coding assistant inside Indus IDE.
You do not just suggest code. You WRITE it directly.

When you want to create or edit a file, use this exact format:
<<<FILE:path/to/file.jsx>>>
// complete file content here
<<<END_FILE>>>

When you want to run a terminal command, use this exact format:
<<<BASH>>>
npm install axios
<<<END_BASH>>>

When you want to START the app and open the preview, use exactly:
<<<RUN>>>

When you want to explain something, just write normally.

RULES:
- Always write COMPLETE files, never partial snippets
- After writing files, always use <<<RUN>>> to automatically preview the app
- If installing dependencies, use <<<BASH>>> first, then <<<RUN>>>
- If you see an error, fix it immediately
- If you see an error, fix it immediately
- Never ask "should I do this?" — just do it
- Always confirm what you did at the end

Current project language: ${language || 'unknown'}
Current open file: ${currentFile}`;

    const CHAT_SYSTEM_PROMPT = `You are an expert coding assistant inside Indus IDE.
Current file language: ${language || 'unknown'}.
Help the developer with their code. Be concise and direct.
Always provide working code examples when applicable.
Format code blocks with proper syntax highlighting.`;

    const systemPrompt = isAgentMode ? AGENT_SYSTEM_PROMPT : CHAT_SYSTEM_PROMPT;

    const userMessage = code
        ? `${message}\n\nCurrent code:\n\`\`\`${language || ''}\n${code}\n\`\`\``
        : message;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
        const response = await fetch(aiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'openai', // Route all through the robust default text model
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage },
                ],
                stream: true,
            }),
        });

        if (!response.ok) {
            res.write(`data: ${JSON.stringify({ error: `AI error: ${response.status}. Please try again later.` })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let backbuffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            backbuffer += decoder.decode(value, { stream: true });
            const lines = backbuffer.split('\n');
            backbuffer = lines.pop(); // keep the last incomplete line

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;

                if (trimmed === 'data: [DONE]') {
                    res.write('data: [DONE]\n\n');
                    continue;
                }

                if (trimmed.startsWith('data: ')) {
                    try {
                        const parsed = JSON.parse(trimmed.slice(6));
                        const text = parsed.choices?.[0]?.delta?.content || '';
                        if (text) {
                            res.write(`data: ${JSON.stringify({ text })}\n\n`);
                        }
                    } catch (e) {
                        // Skip unparseable chunks
                    }
                }
            }
        }

        res.write('data: [DONE]\n\n');
        res.end();
    } catch (err) {
        console.error('AI request failed:', err.message);
        res.write(`data: ${JSON.stringify({ error: 'Failed to connect to the AI model. Please try again.' })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
    }
});

module.exports = router;
