'use client';

import { ChatContainer } from '@/components/chat/ChatContainer';
import { MainLayout } from '@/components/layout/MainLayout';

export default function Home() {
  return (
    <MainLayout>
      <ChatContainer />
    </MainLayout>
  );
}
