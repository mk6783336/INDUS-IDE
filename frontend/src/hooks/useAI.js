import { useState, useCallback, useRef } from 'react';
import { streamAI } from '../lib/api';

export function useAI() {
    const [messages, setMessages] = useState([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [selectedModel, setSelectedModel] = useState('qwen');
    const cancelRef = useRef(null);

    const sendMessage = useCallback((text, code = '', language = '') => {
        const userMsg = { role: 'user', content: text, timestamp: Date.now() };
        setMessages((prev) => [...prev, userMsg]);

        const aiMsg = { role: 'assistant', content: '', timestamp: Date.now() };
        setMessages((prev) => [...prev, aiMsg]);
        setIsStreaming(true);

        const cancel = streamAI(
            { message: text, code, language, model: selectedModel },
            (chunk) => {
                setMessages((prev) => {
                    const updated = [...prev];
                    const last = updated[updated.length - 1];
                    updated[updated.length - 1] = { ...last, content: last.content + chunk };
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
