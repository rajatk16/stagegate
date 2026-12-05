import { randomUUID } from 'node:crypto';

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import { ApiErrorResponse } from '@stagegate/contracts';

import { ERROR_CODES, HTTP_ERROR_CODES, PUBLIC_MESSAGES, REQUEST_ID_HEADER } from '../constants';
import { ApiException } from '../exceptions';
import { RequestContextService } from '../services';
import { ApiError } from '../types';

const normalizeStatus = (status: number): number =>
  Number.isInteger(status) && status >= 400 && status <= 599
    ? status
    : HttpStatus.INTERNAL_SERVER_ERROR;

const resolveStatus = (exception: unknown): number => {
  if (exception instanceof HttpException) {
    return normalizeStatus(exception.getStatus());
  }

  if (exception instanceof Error && 'status' in exception && typeof exception.status === 'number') {
    return normalizeStatus(exception.status);
  }

  return HttpStatus.INTERNAL_SERVER_ERROR;
};

const resolvePublicError = (exception: unknown, status: number): ApiError => {
  if (exception instanceof ApiException && status < 500) {
    return {
      code: exception.code,
      message: exception.publicMessage,
      ...(exception.details !== undefined
        ? {
            details: exception.details,
          }
        : {}),
    };
  }

  const explicitCode =
    exception instanceof HttpException
      ? extractExplicitErrorCode(exception.getResponse())
      : undefined;

  return {
    code:
      explicitCode ??
      HTTP_ERROR_CODES[status] ??
      (status >= 500 ? ERROR_CODES.INTERNAL_SERVER_ERROR : ERROR_CODES.HTTP_ERROR),
    message:
      PUBLIC_MESSAGES[status] ??
      (status >= 500 ? 'An unexpected error occurred' : 'The request could not be completed.'),
  };
};

const extractExplicitErrorCode = (response: unknown): string | undefined => {
  if (typeof response !== 'object' || response === null || !('code' in response)) {
    return undefined;
  }

  return typeof response.code === 'string' ? response.code : undefined;
};

@Catch()
@Injectable()
export class GlobalExceptionFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(
    private readonly adapterHost: HttpAdapterHost,
    private readonly context: RequestContextService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;

    const response = host.switchToHttp().getResponse<Response>();

    const status = resolveStatus(exception);

    const requestId = this.context.getRequestId() ?? randomUUID();

    if (status >= 500) {
      this.logger.error(`HTTP request failed: status=${String(status)} requestId=${requestId}`);
    }

    if (httpAdapter.isHeadersSent(response)) {
      httpAdapter.end(response);
      return;
    }

    const body: ApiErrorResponse = {
      success: false,
      error: resolvePublicError(exception, status),
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
      },
    };

    httpAdapter.setHeader(response, REQUEST_ID_HEADER, requestId);

    if (status === 401) {
      httpAdapter.setHeader(response, 'WWW-Authenticate', 'Bearer');
    }

    httpAdapter.reply(response, body, status);
  }
}
