import { Module } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service';
import { TenantRepositoryFactory } from './tenant-repository.factory';

@Module({
  providers: [TenantContextService, TenantRepositoryFactory],
  exports: [TenantContextService, TenantRepositoryFactory],
})
export class CommonModule {}
