import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MarketDataService } from './marketdata.service';
import { QuoteRequestDto, QuoteResponseDto, CandlesRequestDto, CandlesResponseDto } from '@ai-stock-exchange/contracts';

@Controller()
export class MarketDataController {
  constructor(private marketDataService: MarketDataService) {}

  @MessagePattern('market.quotes.request')
  async getQuote(@Payload() data: QuoteRequestDto): Promise<QuoteResponseDto> {
    return this.marketDataService.getQuote(data);
  }

  @MessagePattern('market.candles.request')
  async getCandles(@Payload() data: CandlesRequestDto): Promise<CandlesResponseDto> {
    return this.marketDataService.getCandles(data);
  }
}

