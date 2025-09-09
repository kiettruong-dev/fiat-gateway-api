import { isNotLocal } from '@/utils/helpers';
import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal server error';
    let details: any = null;
    let code: string | null = 'SERVER_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        title = res;
      } else if (typeof res === 'object') {
        const r = res as Record<string, any>;

        title = r.title || r.message || title;
        code = r.errorCode || code;

        if (
          exception instanceof BadRequestException &&
          Array.isArray(r.message)
        ) {
          if (isNotLocal) {
            this.logger.error(r.message);
          }
          title = r.error || 'Validation failed';
          code = 'VALIDATION_ERROR';
          details = isNotLocal
            ? 'Your request contains invalid data, please check your request'
            : r.message;
        } else {
          details = r.message ?? null;
        }
      }
    } else if (exception instanceof Error) {
      title = exception.message;
      code = 'SERVER_ERROR';
    }

    response.status(status).json({
      status,
      title,
      error: {
        code,
        details,
      },
      timestamp: new Date().toISOString(),
    });
  }
}
