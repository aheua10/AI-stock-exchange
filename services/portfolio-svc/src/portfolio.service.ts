import { Injectable } from '@nestjs/common';
import { PrismaService } from './infra/prisma/prisma.service';
import { FillEventDto } from '@ai-stock-exchange/contracts';
import { Logger } from '@ai-stock-exchange/utils';

@Injectable()
export class PortfolioService {
  private readonly logger = new Logger('PortfolioService');

  constructor(private prisma: PrismaService) {}

  async handleFill(data: FillEventDto): Promise<void> {
    this.logger.log(`Processing fill: ${data.orderId} ${data.symbol} ${data.side} ${data.qty} @ ${data.price}`);

    // Record the fill
    await this.prisma.fill.create({
      data: {
        accountId: data.accountId,
        orderId: data.orderId,
        symbol: data.symbol,
        qty: data.qty,
        price: data.price,
        ts: new Date(data.timestamp),
        commission: data.commission,
      },
    });

    // Update position
    const position = await this.prisma.position.findFirst({
      where: {
        accountId: data.accountId,
        symbol: data.symbol,
      },
    });

    if (position) {
      // Update existing position
      const newQty = data.side === 'buy' ? position.qty + data.qty : position.qty - data.qty;
      if (newQty === 0) {
        await this.prisma.position.delete({ where: { id: position.id } });
      } else {
        const totalValue = position.qty * position.avgPrice;
        const fillValue = data.qty * data.price;
        const newAvgPrice = (totalValue + (data.side === 'buy' ? fillValue : -fillValue)) / newQty;

        await this.prisma.position.update({
          where: { id: position.id },
          data: {
            qty: newQty,
            avgPrice: newAvgPrice,
          },
        });
      }
    } else if (data.side === 'buy') {
      // Create new position
      await this.prisma.position.create({
        data: {
          accountId: data.accountId,
          symbol: data.symbol,
          qty: data.qty,
          avgPrice: data.price,
        },
      });
    }
  }
}

