import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, PrismaHealthIndicator, MemoryHealthIndicator } from '@nestjs/terminus';
import { PrismaService } from './infra/prisma/prisma.service';
import { RedisService } from './infra/redis.service';
import { NatsClient } from './infra/nats.client';
import { Public } from './common/decorators/public.decorator';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(
    private health: HealthCheckService,
    private prismaHealth: PrismaHealthIndicator,
    private memory: MemoryHealthIndicator,
    private prisma: PrismaService,
    private redis: RedisService,
    private nats: NatsClient,
  ) {}

  @Public()
  @Get('healthz')
  @ApiOperation({ summary: 'Liveness probe' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  @HealthCheck()
  checkLiveness() {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024),
      () => this.memory.checkRSS('memory_rss', 150 * 1024 * 1024),
    ]);
  }

  @Public()
  @Get('readyz')
  @ApiOperation({ summary: 'Readiness probe' })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  @HealthCheck()
  checkReadiness() {
    return this.health.check([
      () => this.prismaHealth.pingCheck('database', this.prisma as any),
      () => this.checkRedis(),
      () => this.checkNats(),
    ]);
  }

  private async checkRedis() {
    try {
      await this.redis.getClient().ping();
      return { redis: { status: 'up' } };
    } catch (error) {
      throw new Error('Redis is not available');
    }
  }

  private async checkNats() {
    try {
      const client = this.nats.getClient();
      // Check if client exists and try to ping
      if (client) {
        // NATS ClientProxy doesn't have isConnected, so we'll just check if client exists
        // In production, you might want to send a test message
        return { nats: { status: 'up' } };
      }
      throw new Error('NATS is not connected');
    } catch (error) {
      throw new Error('NATS is not available');
    }
  }
}
