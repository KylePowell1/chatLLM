'use client';

import { ChatMessage } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Bot, User, Cpu, BrainCircuit } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ReasoningContent } from './ReasoningContent';
import { useState } from 'react';
import { motion } from 'framer-motion';

interface MessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  currentResponse?: string;
  isLast?: boolean;
}

export function MessageItem({
  message,
  isStreaming = false,
  currentResponse,
  isLast = false,
}: MessageItemProps) {
  const isUser = message.role === 'user';
  const [showReasoning, setShowReasoning] = useState(true);

  // Parse reasoning and content
  const parseContent = (content: string) => {
    const reasoningMatch = content.match(/<think>([\s\S]*?)<\/think>/);
    if (reasoningMatch) {
      return {
        reasoning: reasoningMatch[1].trim(),
        content: content.replace(/<think>[\s\S]*?<\/think>/, '').trim(),
      };
    }
    return { reasoning: message.reasoning, content };
  };

  const { reasoning, content } = parseContent(
    isStreaming && currentResponse ? currentResponse : message.content
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('flex gap-4 py-4', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg',
          isUser
            ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/20'
            : 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/20'
        )}
      >
        {isUser ? <User size={18} /> : <BrainCircuit size={18} />}
      </div>

      {/* Content */}
      <div
        className={cn(
          'flex-1 max-w-[85%] space-y-2',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        {/* Reasoning (only for assistant) */}
        {!isUser && reasoning && (
          <ReasoningContent
            content={reasoning}
            isExpanded={showReasoning}
            onToggle={() => setShowReasoning(!showReasoning)}
          />
        )}

        {/* Message content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'px-5 py-4 rounded-2xl backdrop-blur-sm',
            isUser
              ? 'bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-white ml-auto'
              : 'bg-slate-800/80 border border-slate-700/50 text-slate-100'
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{content || message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              {content ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }: any) {
                      return inline ? (
                        <code className="bg-slate-900/80 px-1.5 py-0.5 rounded text-cyan-400 text-xs" {...props}>
                          {children}
                        </code>
                      ) : (
                        <pre className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/50 overflow-x-auto">
                          <code className="text-sm" {...props}>{children}</code>
                        </pre>
                      );
                    },
                  }}
                >
                  {content}
                </ReactMarkdown>
              ) : (
                <div className="flex items-center gap-2 text-cyan-400">
                  <Cpu className="w-4 h-4 animate-pulse" />
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                  <span className="text-xs text-slate-400">思考中...</span>
                </div>
              )}
              {isStreaming && content && isLast && (
                <span className="inline-block w-2 h-5 bg-cyan-400 ml-1 animate-pulse" />
              )}
            </div>
          )}
        </motion.div>

        {/* Timestamp */}
        <p className="text-xs text-slate-500 px-2">
          {new Date(message.createdAt).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </motion.div>
  );
}
