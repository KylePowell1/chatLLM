'use client';

import { ReactNode, useEffect } from 'react';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { Sidebar } from './Sidebar';
import { useChatStore } from '@/store/chatStore';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { conversations, currentConversationId, createConversation } = useChatStore();

  // 如果没有对话，自动创建一个
  useEffect(() => {
    if (conversations.length === 0 && !currentConversationId) {
      createConversation();
    }
  }, [conversations.length, currentConversationId, createConversation]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* 动态粒子背景 */}
      <ParticleBackground />

      {/* 主布局 */}
      <div className="relative z-10 flex h-screen">
        {/* 左侧边栏 */}
        <Sidebar />

        {/* 主内容区 */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950/50 backdrop-blur-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
