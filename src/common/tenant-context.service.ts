import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

type Store = { tenantId: string | null };

// exported AsyncLocalStorage so non-DI code (subscribers/tests) can read the current tenant
export const tenantAls = new AsyncLocalStorage<Store>();

export function getCurrentTenantId(): string | null {
  return tenantAls.getStore()?.tenantId ?? null;
}

@Injectable()
export class TenantContextService {
  run(tenantId: string | null, fn: (...args: any[]) => any) {
    return tenantAls.run({ tenantId }, fn);
  }

  getTenantId(): string | null {
    return getCurrentTenantId();
  }
}
