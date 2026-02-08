import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MarketDataService } from './marketdata.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Market Data')
@Controller('market')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MarketDataController {
  constructor(private marketDataService: MarketDataService) {}

  @Get('quotes')
  @ApiOperation({ summary: 'Get latest quote for symbol' })
  @ApiResponse({ status: 200, description: 'Quote retrieved successfully' })
  async getQuote(@Query('symbol') symbol: string) {
    return this.marketDataService.getQuote(symbol);
  }

  @Get('candles')
  @ApiOperation({ summary: 'Get candles for symbol' })
  @ApiResponse({ status: 200, description: 'Candles retrieved successfully' })
  async getCandles(
    @Query('symbol') symbol: string,
    @Query('tf') tf: string,
    @Query('limit') limit?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.marketDataService.getCandles({
      symbol,
      tf,
      limit: limit ? parseInt(limit, 10) : 500,
      start,
      end,
    });
  }
}

