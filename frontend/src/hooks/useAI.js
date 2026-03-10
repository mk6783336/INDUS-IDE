import { useState, useCallback, useRef } from 'react';
import { streamAI } from '../lib/api';

export function useAI() {
    const [messages, setMessages] = useState([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [selectedModel, setSelectedModel] = useState('qwen');
    const cancelRef = useRef(null);

    const sendMessage = useCallback((text, code = '', language = '', currentFile = 'None', isAgentMode = false, onFileAction, onBashAction, onRunAction) => {
        const userMsg = { role: 'user', content: text, timestamp: Date.now() };
        setMessages((prev) => [...prev, userMsg]);

        const aiMsg = { role: 'assistant', content: '', timestamp: Date.now() };
        setMessages((prev) => [...prev, aiMsg]);
        setIsStreaming(true);

        let buffer = '';

        const cancel = streamAI(
            { message: text, code, language, model: selectedModel, currentFile, isAgentMode },
            (chunk) => {
                buffer += chunk;

                if (isAgentMode) {
                    const fileRegex = /<<<FILE:(.+?)>>>([\s\S]*?)<<<END_FILE>>>/g;
                    let fileMatch;
                    while ((fileMatch = fileRegex.exec(buffer)) !== null) {
                        const filePath = fileMatch[1].trim();
                        const fileContent = fileMatch[2];
                        if (onFileAction) onFileAction(filePath, fileContent);
                        // Replace the command block with a custom markdown block for UI rendering
                        buffer = buffer.replace(fileMatch[0], `\n\`\`\`agentfile\n${filePath}\n\`\`\`\n`);
                    }

                    const bashRegex = /<<<BASH>>>([\s\S]*?)<<<END_BASH>>>/g;
                    let bashMatch;
                    while ((bashMatch = bashRegex.exec(buffer)) !== null) {
                        const command = bashMatch[1].trim();
                        if (onBashAction) onBashAction(command);
                        buffer = buffer.replace(bashMatch[0], `\n\`\`\`agentbash\n${command}\n\`\`\`\n`);
                    }

                    const runRegex = /<<<RUN>>>/g;
                    let runMatch;
                    while ((runMatch = runRegex.exec(buffer)) !== null) {
                        if (onRunAction) onRunAction();
                        buffer = buffer.replace(runMatch[0], `\n\`\`\`agentrun\nStarting Preview...\n\`\`\`\n`);
                    }
                }

                setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { ...updated[updated.length - 1], content: buffer };
                    return updated;
                });
            },
            () => setIsStreaming(false)
        );

        cancelRef.current = cancel;
    }, [selectedModel]);

    const stopStreaming = useCallback(() => {
        cancelRef.current?.();
        setIsStreaming(false);
    }, []);

    const clearMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return {
        messages,
        isStreaming,
        selectedModel,
        setSelectedModel,
        sendMessage,
        stopStreaming,
        clearMessages,
    };
}
