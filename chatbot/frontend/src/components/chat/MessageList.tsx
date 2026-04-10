'use client';

import { useEffect, useRef } from 'react';
import { ChatMessage } from '@/types/chat';
import { MessageItem } from './MessageItem';
import { Sparkles, MessageSquare, BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';

interface MessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  reasoning?: string;
  currentResponse?: string;
}

export function MessageList({
  messages,
  isStreaming,
  reasoning,
  currentResponse,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, currentResponse, reasoning]);

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          {/* Animated logo */}
          <div className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur-xl opacity-50 animate-pulse" />
            <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-cyan-500/30"
            >
              <BrainCircuit className="w-12 h-12 text-white" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2"
            >
              DeepSeek AI
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </h2>
            <p className="text-slate-400 mt-2 max-w-md"
            >
              基于 DeepSeek 大语言模型的智能对话助手，支持深度思考和推理
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto mt-6"
          >
            {[
              { icon: '💭', text: '深度思考' },
              { icon: '⚡', text: '流式响应' },
              { icon: '🔒', text: '安全可靠' },
              { icon: '🚀', text: '极速体验' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-slate-300"
              >
                {item.icon} {item.text}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
    >
      <div className="max-w-4xl mx-auto px-6 py-6 space-y-2"
      >
        {messages.map((message, index) => (
          <div key={message.id}
          >
            <MessageItem
              message={message}
              isStreaming={
                isStreaming &&
                index === messages.length - 1 &&
                message.role === 'assistant'
              }
              currentResponse={
                isStreaming && index === messages.length - 1
                  ? currentResponse
                  : undefined
              }
              isLast={index === messages.length - 1}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
