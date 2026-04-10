import { AIProvider } from './providers/base';
import { DeepSeekProvider } from './providers/deepseek';

// Singleton instance
let aiProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (!aiProvider) {
    aiProvider = new DeepSeekProvider();
  }
  return aiProvider;
}

export function resetAIProvider(): void {
  aiProvider = null;
}

export * from './providers/base';