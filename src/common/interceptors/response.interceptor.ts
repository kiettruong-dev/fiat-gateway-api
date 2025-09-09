import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable()
export class ResponseInterceptor<T>
  implements
    NestInterceptor<T, { statusCode: number; message: string; data: T }>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<{ statusCode: number; message: string; data: T }> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();
    return next.handle().pipe(
      map((data) => ({
        statusCode: response.statusCode,
        message: 'SUCCESS',
        timestamp: new Date().toISOString(),
        data,
      })),
    );
  }
}
