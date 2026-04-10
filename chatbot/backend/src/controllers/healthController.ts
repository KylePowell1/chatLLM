import { Request, Response } from 'express';
import { getAIProvider } from '../services/ai';
import { HealthResponse } from '../types';

export async function getHealth(req: Request, res: Response): Promise<void> {
  const aiProvider = getAIProvider();

  // Check DeepSeek health
  const deepseekHealth = await aiProvider.checkHealth();

  const health: HealthResponse = {
    status: deepseekHealth.status === 'ok' ? 'ok' : 'error',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    services: {
      deepseek: deepseekHealth,
    },
  };

  res.status(deepseekHealth.status === 'ok' ? 200 : 503).json(health);
}

export async function getDeepSeekHealth(req: Request, res: Response): Promise<void> {
  const aiProvider = getAIProvider();
  const health = await aiProvider.checkHealth();

  res.status(health.status === 'ok' ? 200 : 503).json({
    provider: 'deepseek',
    ...health,
  });
}
