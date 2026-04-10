import OpenAI from 'openai';
import { ChatMessage, StreamChunk } from '../../../types';
import { AIProvider, ChatOptions } from './base';

export class DeepSeekProvider implements AIProvider {
  readonly name = 'DeepSeek';
  readonly model: string;

  private client: OpenAI;
  private baseUrl: string;

  constructor() {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    this.baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
    // 固定使用 deepseek-chat 作为默认模型
    this.model = 'deepseek-chat';

    if (!apiKey) {
      throw new Error('DEEPSEEK_API_KEY is not configured in environment variables');
    }

    this.client = new OpenAI({
      apiKey,
      baseURL: this.baseUrl,
    });

    console.log(`[DeepSeek] Initialized with model: ${this.model}`);
  }

  async checkHealth(): Promise<{ status: 'ok' | 'error'; latency: number; error?: string }> {
    const startTime = Date.now();

    try {
      // Try a simple API call to check connectivity
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
        stream: false,
      });

      const latency = Date.now() - startTime;

      if (response.choices && response.choices.length > 0) {
        return { status: 'ok', latency };
      }

      return { status: 'error', latency, error: 'Empty response from DeepSeek' };
    } catch (error) {
      const latency = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { status: 'error', latency, error: errorMessage };
    }
  }

  async *chatStream(
    messages: ChatMessage[],
    options: ChatOptions = {}
  ): AsyncGenerator<StreamChunk, void, unknown> {
    const { temperature = 0.7, maxTokens = 2000 } = options;

    try {
      const stream = await this.client.chat.completions.create({
        model: this.model,
        messages: messages as any,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      });

      let hasReasoningStarted = false;
      let hasContentStarted = false;

      for await (const chunk of stream) {
        const choice = chunk.choices[0];

        if (!choice) continue;

        const delta = choice.delta as any;

        // Handle reasoning content (thinking process)
        if (delta?.reasoning_content) {
          if (!hasReasoningStarted) {
            hasReasoningStarted = true;
            yield { type: 'reasoning', content: '' };
          }
          yield {
            type: 'reasoning',
            content: delta.reasoning_content,
          };
        }

        // Handle regular content
        if (delta?.content) {
          if (!hasContentStarted) {
            hasContentStarted = true;
            // If we had reasoning, mark it as complete
            if (hasReasoningStarted) {
              yield { type: 'reasoning', content: '[DONE]' };
            }
          }
          yield {
            type: 'content',
            content: delta.content,
          };
        }

        // Check if stream is complete
        if (choice.finish_reason === 'stop' || choice.finish_reason === 'length') {
          yield { type: 'done' };
          return;
        }
      }

      yield { type: 'done' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      yield { type: 'error', error: errorMessage };
    }
  }
}