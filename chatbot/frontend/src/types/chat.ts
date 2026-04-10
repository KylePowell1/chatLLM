// DeepSeek API 字段规范 - 基于实际接口测试

export type MessageRole = 'user' | 'assistant' | 'system';

// 前端消息类型
export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  reasoning?: string;  // 思考过程 (仅 deepseek-reasoner 模型)
  createdAt: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// SSE 流式响应 chunk 类型
// 对应 DeepSeek API: delta 字段
export interface StreamChunk {
  type: 'reasoning' | 'content' | 'done' | 'error';
  content?: string;    // 片段内容
  error?: string;      // 错误信息
}

// DeepSeek API 原始响应类型
export interface DeepSeekDelta {
  role?: 'assistant';  // 只在第一个 chunk 出现
  content?: string;    // 回答内容
  reasoning_content?: string;  // 思考过程 (仅 reasoning 模型)
}

export interface DeepSeekStreamChoice {
  index: number;
  delta: DeepSeekDelta;
  finish_reason: 'stop' | 'length' | 'content_filter' | null;
}

export interface DeepSeekStreamResponse {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  system_fingerprint?: string;
  choices: DeepSeekStreamChoice[];
}
