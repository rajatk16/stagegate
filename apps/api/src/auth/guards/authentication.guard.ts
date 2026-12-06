import { Injectable, Logger, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AUTHENTICATION_MODE_KEY, RECENT_AUTHENTICATION_KEY } from '../constants';
import { setRequestAuthenticationContext } from '../context';
import { AuthenticationMode } from '../enums';
import { extractRequestBearerToken } from '../extractors';
import { toRequestAuthenticationHttpException } from '../mappers';
import { assertRecentAuthentication } from '../policies';
import { AuthenticatedUserService, AuthenticationService } from '../services';

import type { Request, Response } from 'express';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  private readonly logger = new Logger(AuthenticationGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly authenticationService: AuthenticationService,
    private readonly authenticatedUserService: AuthenticatedUserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return false;
    }

    const targets = [context.getHandler(), context.getClass()];

    const mode =
      this.reflector.getAllAndOverride<AuthenticationMode | undefined>(
        AUTHENTICATION_MODE_KEY,
        targets,
      ) ?? AuthenticationMode.AUTHENTICATED;

    const recentAuthMaxAge = this.reflector.getAllAndOverride<number | undefined>(
      RECENT_AUTHENTICATION_KEY,
      targets,
    );

    const http = context.switchToHttp();

    const request = http.getRequest<Request>();

    const response = http.getResponse<Response>();

    if (mode === AuthenticationMode.PUBLIC && recentAuthMaxAge === undefined) {
      return true;
    }

    response.setHeader('Cache-Control', 'no-store');

    try {
      if (mode !== AuthenticationMode.IDENTITY_ONLY && mode !== AuthenticationMode.AUTHENTICATED) {
        throw new Error('Invalid authentication mode configuration.');
      }

      const token = extractRequestBearerToken(request);

      const identity = await this.authenticationService.verifyIdToken(token);

      if (recentAuthMaxAge !== undefined) {
        assertRecentAuthentication(identity.authenticatedAt, recentAuthMaxAge);
      }

      if (mode === AuthenticationMode.IDENTITY_ONLY) {
        setRequestAuthenticationContext(request, {
          mode,
          identity,
        });

        return true;
      }

      const user = await this.authenticatedUserService.resolve(identity);

      setRequestAuthenticationContext(request, {
        mode: AuthenticationMode.AUTHENTICATED,
        identity,
        user,
      });

      return true;
    } catch (error) {
      const exception = toRequestAuthenticationHttpException(error);

      const status = exception.getStatus();

      if (status === 401) {
        response.setHeader('WWW-Authenticate', 'Bearer realm="stagegate"');
      }

      const body: unknown = exception.getResponse();

      const code =
        typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
          ? body.code
          : 'SESSION_RESOLUTION_FAILED';

      const log = {
        event: 'auth.request.rejected',
        controller: context.getClass().name,
        handler: context.getHandler().name,
        authenticationMode: mode,
        statusCode: status,
        code,
      };

      if (status >= 500) {
        this.logger.error(log);
      } else {
        this.logger.warn(log);
      }

      throw exception;
    }
  }
}
