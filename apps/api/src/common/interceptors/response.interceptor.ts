import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, Observable } from 'rxjs';

import { RAW_RESPONSE_KEY } from '../constants';
import { RequestContextService } from '../services';
import { ApiSuccessResponse } from '../types';

@Injectable()
export class ResponseInterceptor implements NestInterceptor<unknown, unknown> {
  constructor(
    private readonly reflector: Reflector,
    private readonly context: RequestContextService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const rawResponse = this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (rawResponse) {
      return next.handle();
    }

    return next.handle().pipe(
      map(
        (data: unknown): ApiSuccessResponse<unknown> | StreamableFile => {
          if (data instanceof StreamableFile) {
            return data;
          }

          return {
            success: true,
            data: data ?? null,
            meta: {
              requestId: this.context.require().requestId,
              timestamp: new Date().toISOString(),
            },
          };
        },
      ),
    );
  }
}
