import { Injectable } from '@nestjs/common';
import { NatsClient } from '../../infra/nats.client';
import { QuoteRequestDto, QuoteResponseDto, CandlesRequestDto, CandlesResponseDto } from '@ai-stock-exchange/contracts';

@Injectable()
export class MarketDataService {
  constructor(private nats: NatsClient) {}

  async getQuote(symbol: string): Promise<QuoteResponseDto> {
    return this.nats.send<QuoteRequestDto, QuoteResponseDto>('market.quotes.request', { symbol });
  }

  async getCandles(data: CandlesRequestDto): Promise<CandlesResponseDto> {
    return this.nats.send<CandlesRequestDto, CandlesResponseDto>('market.candles.request', data);
  }
}

