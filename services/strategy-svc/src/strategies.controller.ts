import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { StrategiesService } from './strategies.service';
import {
  StrategyCreateDto,
  StrategyDto,
  RunRequestDto,
  BacktestRequestDto,
} from '@ai-stock-exchange/contracts';

@Controller()
export class StrategiesController {
  constructor(private strategiesService: StrategiesService) {}

  @MessagePattern('strategy.list')
  async list(@Payload() data: { userId: string }): Promise<StrategyDto[]> {
    return this.strategiesService.list(data.userId);
  }

  @MessagePattern('strategy.get')
  async get(@Payload() data: { id: string; userId: string }): Promise<StrategyDto> {
    return this.strategiesService.get(data.id, data.userId);
  }

  @MessagePattern('strategy.create')
  async create(@Payload() data: StrategyCreateDto): Promise<StrategyDto> {
    return this.strategiesService.create(data);
  }

  @MessagePattern('strategy.update')
  async update(@Payload() data: { id: string; userId: string; data: any }): Promise<StrategyDto> {
    return this.strategiesService.update(data.id, data.userId, data.data);
  }

  @MessagePattern('strategy.delete')
  async delete(@Payload() data: { id: string; userId: string }): Promise<void> {
    return this.strategiesService.delete(data.id, data.userId);
  }

  @MessagePattern('strategy.run.request')
  async run(@Payload() data: RunRequestDto): Promise<{ runId: string; status: string }> {
    return this.strategiesService.run(data);
  }

  @MessagePattern('strategy.backtest.request')
  async backtest(@Payload() data: BacktestRequestDto): Promise<any> {
    return this.strategiesService.backtest(data);
  }
}

