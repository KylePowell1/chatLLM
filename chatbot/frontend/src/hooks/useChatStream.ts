'use client';

import { useState, useCallback, useRef } from 'react';
import { StreamChunk } from '@/types/chat';

interface UseChatStreamOptions {
  apiUrl?: string;
}

export function useChatStream(options: UseChatStreamOptions = {}) {
  const { apiUrl = 'http://localhost:3007' } = options;
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState<string>('');
  const [currentResponse, setCurrentResponse] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (
      message: string,
      history: Array<{ role: string; content: string }>,
      onChunk: (chunk: StreamChunk) => void
    ) => {
      setIsStreaming(true);
      setError(null);
      setReasoning('');
      setCurrentResponse('');

      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch(`${apiUrl}/api/chat/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message,
            messages: history,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data: ')) continue;

            const data = trimmed.slice(6);
            if (data === '[DONE]') continue;

            try {
              const chunk: StreamChunk = JSON.parse(data);

              if (chunk.type === 'reasoning') {
                setReasoning((prev) => prev + (chunk.content || ''));
              } else if (chunk.type === 'content') {
                setCurrentResponse((prev) => prev + (chunk.content || ''));
              } else if (chunk.type === 'error') {
                setError(chunk.error || 'Unknown error');
              }

              onChunk(chunk);
            } catch (e) {
              console.error('Failed to parse chunk:', data);
            }
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('Request aborted');
        } else {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          setError(errorMessage);
          onChunk({ type: 'error', error: errorMessage });
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [apiUrl]
  );

  const abortStream = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  return {
    isStreaming,
    error,
    reasoning,
    currentResponse,
    sendMessage,
    abortStream,
  };
}
