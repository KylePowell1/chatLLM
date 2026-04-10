// Message role types
export type MessageRole = 'user' | 'assistant' | 'system';

// Chat message structure
export interface ChatMessage {
  role: MessageRole;
  content: string;
}

// Stream chunk types
export type StreamChunkType = 'reasoning' | 'content' | 'done' | 'error';

export interface StreamChunk {
  type: StreamChunkType;
  content?: string;
  error?: string;
}

// Chat request body
export interface ChatRequest {
  message: string;
  conversationId?: string;
  messages?: ChatMessage[];
}

// Health check response
export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  services: {
    deepseek: {
      status: 'ok' | 'error';
      latency?: number;
      error?: string;
    };
  };
}

// DeepSeek API specific types based on actual API response
export interface DeepSeekDelta {
  role?: 'assistant';
  content?: string;
  reasoning_content?: string;  // Only present in deepseek-reasoner model
}

export interface DeepSeekStreamChoice {
  index: number;
  delta: DeepSeekDelta;
  finish_reason: 'stop' | 'length' | 'content_filter' | null;
  logprobs?: null;
}

export interface DeepSeekStreamResponse {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  system_fingerprint?: string;
  choices: DeepSeekStreamChoice[];
}