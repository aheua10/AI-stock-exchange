import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { RedisService } from '../../infra/redis.service';

@Injectable()
export class ThrottleGuard implements CanActivate {
  constructor(private redisService: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const ip = request.ip || request.connection.remoteAddress;
    
    // Use user ID if authenticated, otherwise IP address
    const key = user ? `throttle:user:${user.sub}` : `throttle:ip:${ip}`;
    
    // Rate limit: 100 requests per minute
    const limit = 100;
    const window = 60; // seconds
    
    const current = await this.redisService.incr(key);
    
    if (current === 1) {
      await this.redisService.expire(key, window);
    }
    
    if (current > limit) {
      throw new HttpException(
        {
          code: 'RATE_LIMITED',
          message: 'Rate limit exceeded',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    
    return true;
  }
}
