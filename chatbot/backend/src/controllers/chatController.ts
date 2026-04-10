import { Request, Response } from 'express';
import { getAIProvider } from '../services/ai';
import { ChatRequest, ChatMessage, StreamChunk } from '../types';

export async function chatStream(req: Request, res: Response): Promise<void> {
  const { message, conversationId, messages = [] } = req.body as ChatRequest;

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

  try {
    const aiProvider = getAIProvider();

    // Build message history
    const chatMessages: ChatMessage[] = [
      ...(messages.length > 0
        ? messages
        : []),
      { role: 'user', content: message },
    ];

    // Stream response
    const stream = aiProvider.chatStream(chatMessages, {
      temperature: 0.7,
      maxTokens: 4000,
    });

    for await (const chunk of stream) {
      // Send SSE formatted data
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);

      // If done or error, end the stream
      if (chunk.type === 'done' || chunk.type === 'error') {
        break;
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorChunk: StreamChunk = {
      type: 'error',
      error: errorMessage,
    };
    res.write(`data: ${JSON.stringify(errorChunk)}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
