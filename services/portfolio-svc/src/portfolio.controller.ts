import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PortfolioService } from './portfolio.service';
import { FillEventDto } from '@ai-stock-exchange/contracts';

@Controller()
export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  @EventPattern('order.events.fill')
  async handleFill(@Payload() data: FillEventDto): Promise<void> {
    return this.portfolioService.handleFill(data);
  }
}

