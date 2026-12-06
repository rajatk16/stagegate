import { Global, Module } from '@nestjs/common';

import { RequestContextMiddleware } from './middlewares';
import { RequestContextService } from './services';

@Global()
@Module({
  providers: [RequestContextService, RequestContextMiddleware],
  exports: [RequestContextService, RequestContextMiddleware],
})
export class RequestContextModule {}
