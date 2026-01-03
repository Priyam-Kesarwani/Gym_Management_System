import { Injectable } from '@nestjs/common';
import { DataSource, EntityTarget, Repository } from 'typeorm';
import { TenantContextService } from './tenant-context.service';

@Injectable()
export class TenantRepositoryFactory {
  constructor(private dataSource: DataSource, private tenantCtx: TenantContextService) {}

  getRepo<T>(entity: EntityTarget<T>): TenantAwareRepository<T> {
    // TypeORM returns a Repository<ObjectLiteral> in some cases; cast to Repository<T>
    const repo = this.dataSource.getRepository(entity as any) as Repository<T>;
    return new TenantAwareRepository<T>(repo, this.tenantCtx);
  }
}

export class TenantAwareRepository<T> {
  constructor(public repo: Repository<T>, private tenantCtx: TenantContextService) {}

  private get tenantId(): string {
    const t = this.tenantCtx.getTenantId();
    if (!t) throw new Error('Missing tenant id in request context (set x-tenant-id header)');
    return t;
  }

  createQueryBuilder(alias = 'e') {
    return this.repo.createQueryBuilder(alias).andWhere(`${alias}.tenantId = :tenantId`, { tenantId: this.tenantId });
  }

  async find(options?: any) {
    // simple wrapper: combine where clauses and always apply tenant filter
    const qb = this.repo.createQueryBuilder('e');
    if (options?.where) qb.where(options.where);
    qb.andWhere('e.tenantId = :tenantId', { tenantId: this.tenantId });
    if (options?.relations) {
      for (const r of options.relations) qb.leftJoinAndSelect(`e.${r}`, r);
    }
    return qb.getMany();
  }

  async findOneById(id: string) {
    return this.repo
      .createQueryBuilder('e')
      .where('e.id = :id', { id })
      .andWhere('e.tenantId = :tenantId', { tenantId: this.tenantId })
      .getOne();
  }

  async save(entity: any) {
    if (!entity.tenantId) entity.tenantId = this.tenantId;
    return this.repo.save(entity);
  }

  // other helper wrappers can be added as needed
}
