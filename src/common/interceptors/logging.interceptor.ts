import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { catchError, Observable, tap } from 'rxjs';
import { PinoLogger } from 'nestjs-pino';
import { v4 as uuidv4 } from 'uuid';
import { throwError } from 'rxjs';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: PinoLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const requestContext = {
      requestId: req.id || uuidv4(),
      method: req.method,
      url: req.url,
      params: req.params,
      query: req.query,
      body: req.body,
      ip: req.headers['x-forwarded-for'] || req.ip,
    };

    const now = Date.now();
    const duration = Date.now() - now;
    if (req.url === '/health') {
      return next.handle();
    }
    if (duration > 5000) {
      this.logger.warn(requestContext, 'Incoming request took too long');
    }
    this.logger.info(requestContext, 'Incoming request');
    return next.handle().pipe(
      tap((responseBody) => {
        this.logger.info(
          {
            requestId: requestContext.requestId,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            response: responseBody,
          },
          `Request completed ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - now}ms`,
        );
      }),
      catchError((err) => {
        this.logger.error(
          {
            requestId: requestContext.requestId,
            method: req.method,
            url: req.url,
            statusCode: err.status || 500,
            duration: `${Date.now() - now}ms`,
            error: {
              message: err.message,
              stack: err.stack,
            },
          },
          'Request failed',
        );
        return throwError(() => err);
      }),
    );
  }
}
