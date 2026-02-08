import { Injectable } from '@nestjs/common';
import { NatsClient } from '../../infra/nats.client';
import { StrategyCreateDto, RunRequestDto, BacktestRequestDto, StrategyDto } from '@ai-stock-exchange/contracts';

@Injectable()
export class StrategiesService {
  constructor(private nats: NatsClient) {}

  async list(userId: string): Promise<StrategyDto[]> {
    return this.nats.send<{ userId: string }, StrategyDto[]>('strategy.list', { userId });
  }

  async create(data: StrategyCreateDto): Promise<StrategyDto> {
    return this.nats.send<StrategyCreateDto, StrategyDto>('strategy.create', data);
  }

  async run(data: RunRequestDto): Promise<{ runId: string; status: string }> {
    return this.nats.send<RunRequestDto, { runId: string; status: string }>('strategy.run.request', data);
  }

  async backtest(data: BacktestRequestDto) {
    return this.nats.send<BacktestRequestDto, any>('strategy.backtest.request', data);
  }
}

