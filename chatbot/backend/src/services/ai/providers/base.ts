import { ChatMessage, StreamChunk } from '../../../types';

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export interface AIProvider {
  readonly name: string;
  readonly model: string;

  /**
   * Check if the provider is properly configured and accessible
   */
  checkHealth(): Promise<{ status: 'ok' | 'error'; latency: number; error?: string }>;

  /**
   * Stream chat completion with reasoning support
   */
  chatStream(
    messages: ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk, void, unknown>;
}