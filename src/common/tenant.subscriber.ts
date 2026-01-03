import { EventSubscriber, EntitySubscriberInterface, InsertEvent, UpdateEvent } from 'typeorm';
import { getCurrentTenantId } from './tenant-context.service';

@EventSubscriber()
export class TenantSubscriber implements EntitySubscriberInterface<any> {
  beforeInsert(event: InsertEvent<any>) {
    const tenantId = getCurrentTenantId();
    if (!tenantId) throw new Error('Missing tenant context (x-tenant-id header)');
    if (event.entity && 'tenantId' in event.entity && !event.entity.tenantId) {
      event.entity.tenantId = tenantId;
    }
  }

  beforeUpdate(event: UpdateEvent<any>) {
    const tenantId = getCurrentTenantId();
    if (!tenantId) throw new Error('Missing tenant context (x-tenant-id header)');
    if (event.entity && 'tenantId' in event.entity) {
      if (!event.entity.tenantId) event.entity.tenantId = tenantId;
      if (event.entity.tenantId !== tenantId) throw new Error('Cannot change tenantId');
    }
  }
}
