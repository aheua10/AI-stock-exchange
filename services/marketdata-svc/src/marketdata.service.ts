import { Injectable } from '@nestjs/common';
import { RedisService } from './infra/redis.service';
import { QuoteRequestDto, QuoteResponseDto, CandlesRequestDto, CandlesResponseDto, CandleDto } from '@ai-stock-exchange/contracts';
import { Logger } from '@ai-stock-exchange/utils';

@Injectable()
export class MarketDataService {
  private readonly logger = new Logger('MarketDataService');

  constructor(private redis: RedisService) {}

  async getQuote(data: QuoteRequestDto): Promise<QuoteResponseDto> {
    // Check cache first
    const cacheKey = `quote:${data.symbol}`;
    const cached = await this.redis.getClient().get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // TODO: Fetch from market data provider (Alpaca, Polygon, etc.)
    // For now, return mock data
    const quote: QuoteResponseDto = {
      symbol: data.symbol,
      bid: 100.0,
      ask: 100.1,
      last: 100.05,
      volume: 1000000,
      timestamp: new Date(),
    };

    // Cache for 1 second
    await this.redis.getClient().setEx(cacheKey, 1, JSON.stringify(quote));

    return quote;
  }

  async getCandles(data: CandlesRequestDto): Promise<CandlesResponseDto> {
    // Check cache first
    const cacheKey = `candles:${data.symbol}:${data.tf}:${data.limit}`;
    const cached = await this.redis.getClient().get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // TODO: Fetch from market data provider
    // For now, return mock data
    const candles: CandleDto[] = [];
    const now = new Date();
    for (let i = data.limit - 1; i >= 0; i--) {
      candles.push({
        timestamp: new Date(now.getTime() - i * 60000), // 1 minute intervals
        open: 100 + Math.random() * 2,
        high: 101 + Math.random() * 2,
        low: 99 + Math.random() * 2,
        close: 100 + Math.random() * 2,
        volume: Math.floor(Math.random() * 1000000),
      });
    }

    const response: CandlesResponseDto = {
      symbol: data.symbol,
      tf: data.tf,
      candles,
    };

    // Cache for 1 minute
    await this.redis.getClient().setEx(cacheKey, 60, JSON.stringify(response));

    return response;
  }
}

