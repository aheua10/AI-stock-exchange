import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { Logger } from '@ai-stock-exchange/utils';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, ip } = request;
    const userAgent = request.get('User-Agent') || '';
    const correlationId = request.get('x-request-id') || this.generateCorrelationId();

    // Add correlation ID to response headers
    response.setHeader('x-request-id', correlationId);

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const { statusCode } = response;
          const contentLength = response.get('content-length');
          const duration = Date.now() - startTime;

          this.logger.info({
            method,
            url,
            statusCode,
            contentLength,
            duration,
            ip,
            userAgent,
            correlationId,
          }, `${method} ${url} ${statusCode} - ${duration}ms`);
        },
        error: (error) => {
          const { statusCode } = response;
          const duration = Date.now() - startTime;

          this.logger.error({
            method,
            url,
            statusCode,
            duration,
            ip,
            userAgent,
            correlationId,
            error: error.message,
            stack: error.stack,
          }, `${method} ${url} ${statusCode} - ${duration}ms - ERROR`);
        },
      }),
    );
  }

  private generateCorrelationId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}
