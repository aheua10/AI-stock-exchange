import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StrategiesService } from './strategies.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PaidPlanGuard } from '../../common/guards/paid-plan.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { StrategyCreateDto, RunRequestDto, BacktestRequestDto } from '@ai-stock-exchange/contracts';

@ApiTags('Strategies')
@Controller('strategies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StrategiesController {
  constructor(private strategiesService: StrategiesService) {}

  @Get()
  @ApiOperation({ summary: 'List user strategies' })
  @ApiResponse({ status: 200, description: 'Strategies retrieved successfully' })
  async list(@Request() req) {
    return this.strategiesService.list(req.user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new strategy' })
  @ApiResponse({ status: 201, description: 'Strategy created successfully' })
  async create(
    @Body(new ZodValidationPipe(StrategyCreateDto)) body: StrategyCreateDto,
    @Request() req,
  ) {
    return this.strategiesService.create({ ...body, userId: req.user.sub });
  }

  @Post(':id/run')
  @UseGuards(PaidPlanGuard)
  @ApiOperation({ summary: 'Request strategy execution' })
  @ApiResponse({ status: 200, description: 'Strategy run requested' })
  @ApiResponse({ status: 403, description: 'Paid plan required' })
  async run(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(RunRequestDto)) body: RunRequestDto,
    @Request() req,
  ) {
    return this.strategiesService.run({ ...body, strategyId: id, userId: req.user.sub });
  }

  @Post(':id/backtest')
  @ApiOperation({ summary: 'Run backtest for strategy' })
  @ApiResponse({ status: 200, description: 'Backtest completed' })
  async backtest(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(BacktestRequestDto)) body: BacktestRequestDto,
    @Request() req,
  ) {
    return this.strategiesService.backtest({ ...body, strategyId: id, userId: req.user.sub });
  }
}

