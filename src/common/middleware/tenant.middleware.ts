import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantContextService } from '../tenant-context.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private tenantCtx: TenantContextService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const tenantId = (req.headers['x-tenant-id'] as string) || null;
    // run the rest of the request inside the tenant async context
    this.tenantCtx.run(tenantId, () => next());
  }
}

export default TenantMiddleware;