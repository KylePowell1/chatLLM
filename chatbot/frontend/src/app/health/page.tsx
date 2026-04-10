'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle, XCircle, RefreshCw, Activity, Server, Cpu } from 'lucide-react';

interface HealthStatus {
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

export default function HealthPage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const checkHealth = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:3007/api/health');
      const data = await response.json();
      setHealth(data);
    } catch (err) {
      setError('无法连接到后端服务器，请确保后端服务已启动 (http://localhost:3007)');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}小时 ${minutes}分钟`;
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">系统健康检查</h1>
            <p className="text-muted-foreground mt-1">
              监控后端服务和 AI 模型连接状态
            </p>
          </div>
          <Button
            onClick={checkHealth}
            disabled={loading}
            variant="outline"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {health && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">整体状态</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    {health.status === 'ok' ? (
                      <>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="text-2xl font-bold text-green-500">正常</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-red-500" />
                        <span className="text-2xl font-bold text-red-500">异常</span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">运行时间</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatUptime(health.uptime)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">版本</CardTitle>
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{health.version}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>服务状态</CardTitle>
                <CardDescription>
                  各组件连接状态和服务质量
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${health.services.deepseek.status === 'ok' ? 'bg-green-500' : 'bg-red-500'}`} />
                    <div>
                      <p className="font-medium">DeepSeek AI</p>
                      <p className="text-sm text-muted-foreground">
                        {health.services.deepseek.status === 'ok'
                          ? `响应时间: ${health.services.deepseek.latency}ms`
                          : health.services.deepseek.error}
                      </p>
                    </div>
                  </div>
                  <Badge variant={health.services.deepseek.status === 'ok' ? 'default' : 'destructive'}>
                    {health.services.deepseek.status === 'ok' ? '正常' : '错误'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <div className="text-sm text-muted-foreground">
              <p>最后检查时间: {new Date(health.timestamp).toLocaleString('zh-CN')}</p>
              <p>自动刷新间隔: 30秒</p>
            </div>
          </>
        )}

        <div className="flex justify-center space-x-4 pt-4">
          <Button variant="outline" onClick={() => window.location.href = '/'}>
            返回首页
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/login'}>
            登录页面
          </Button>
        </div>
      </div>
    </div>
  );
}
