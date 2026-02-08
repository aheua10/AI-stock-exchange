import { Injectable } from '@nestjs/common';
import { PrismaService } from './infra/prisma/prisma.service';
import {
  StrategyCreateDto,
  StrategyDto,
  RunRequestDto,
  BacktestRequestDto,
} from '@ai-stock-exchange/contracts';

@Injectable()
export class StrategiesService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string): Promise<StrategyDto[]> {
    const strategies = await this.prisma.strategy.findMany({
      where: { userId },
    });
    return strategies.map(this.toDto);
  }

  async get(id: string, userId: string): Promise<StrategyDto> {
    const strategy = await this.prisma.strategy.findFirst({
      where: { id, userId },
    });
    if (!strategy) {
      throw new Error('Strategy not found');
    }
    return this.toDto(strategy);
  }

  async create(data: StrategyCreateDto): Promise<StrategyDto> {
    const strategy = await this.prisma.strategy.create({
      data: {
        userId: data.userId,
        name: data.name,
        code: data.code,
        params: data.params || {},
        status: data.status || 'active',
      },
    });
    return this.toDto(strategy);
  }

  async update(id: string, userId: string, data: any): Promise<StrategyDto> {
    const strategy = await this.prisma.strategy.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.code && { code: data.code }),
        ...(data.params && { params: data.params }),
        ...(data.status && { status: data.status }),
      },
    });
    return this.toDto(strategy);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.prisma.strategy.deleteMany({
      where: { id, userId },
    });
  }

  async run(data: RunRequestDto): Promise<{ runId: string; status: string }> {
    // Create a run record
    const run = await this.prisma.run.create({
      data: {
        strategyId: data.strategyId,
        status: 'queued',
        metrics: {},
      },
    });
    // TODO: Emit order.place intents for Executor
    return { runId: run.id, status: run.status };
  }

  async backtest(data: BacktestRequestDto): Promise<any> {
    // TODO: Query MarketData for candles, run backtest
    return {
      strategyId: data.strategyId,
      equityCurve: [],
      stats: {
        cagr: 0,
        sharpe: 0,
        maxDrawdown: 0,
        totalReturn: 0,
      },
    };
  }

  private toDto(strategy: any): StrategyDto {
    return {
      id: strategy.id,
      userId: strategy.userId,
      name: strategy.name,
      code: strategy.code,
      params: strategy.params,
      status: strategy.status,
      createdAt: strategy.createdAt,
      updatedAt: strategy.updatedAt,
    };
  }
}

