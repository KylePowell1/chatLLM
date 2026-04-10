'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chatStore';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { useChatStream } from '@/hooks/useChatStream';
import { v4 as uuidv4 } from 'uuid';
import { Bot, Sparkles } from 'lucide-react';

export function ChatContainer() {
  const {
    getCurrentConversation,
    currentConversationId,
    addMessageToCurrent,
    updateLastMessage,
  } = useChatStore();

  const { isStreaming, sendMessage, reasoning, currentResponse } = useChatStream();

  const conversation = getCurrentConversation();
  const messages = conversation?.messages || [];

  // 当流式响应更新时，更新最后一条消息
  const prevResponseRef = useRef(currentResponse);
  const prevReasoningRef = useRef(reasoning);

  useEffect(() => {
    if (isStreaming && (currentResponse !== prevResponseRef.current || reasoning !== prevReasoningRef.current)) {
      updateLastMessage(currentResponse, reasoning);
      prevResponseRef.current = currentResponse;
      prevReasoningRef.current = reasoning;
    }
  }, [isStreaming, currentResponse, reasoning, updateLastMessage]);

  const handleSendMessage = async (content: string) => {
    if (!currentConversationId) return;

    // 添加用户消息
    const userMessage = {
      id: uuidv4(),
      role: 'user' as const,
      content,
      createdAt: new Date(),
    };
    addMessageToCurrent(userMessage);

    // 创建AI消息占位
    const assistantMessage = {
      id: uuidv4(),
      role: 'assistant' as const,
      content: '',
      createdAt: new Date(),
    };
    addMessageToCurrent(assistantMessage);

    // 准备历史记录
    const history = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 发送请求
    await sendMessage(content, history, (chunk) => {
      // 流式处理在useEffect中完成
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="h-16 border-b border-slate-700/50 flex items-center px-6 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
            <Bot className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white flex items-center gap-2">
              DeepSeek AI
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <p className="text-xs text-slate-400">
              {isStreaming ? '思考中...' : '准备就绪'}
            </p>
          </div>
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-hidden">
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          reasoning={reasoning}
          currentResponse={currentResponse}
        />
      </div>

      {/* Chat Input */}
      <div className="border-t border-slate-700/50 p-4 bg-slate-900/50 backdrop-blur-sm">
        <ChatInput
          onSend={handleSendMessage}
          disabled={isStreaming}
          placeholder={isStreaming ? '等待 AI 回复...' : '输入消息，按 Enter 发送'}
        />
      </div>
    </div>
  );
}
