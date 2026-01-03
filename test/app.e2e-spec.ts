import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../src/users/users.module';
import { CommonModule } from '../src/common/common.module';
import { User } from '../src/users/user.entity';
import { Tenant } from '../src/tenants/tenant.entity';
import { TenantSubscriber } from '../src/common/tenant.subscriber';

describe('Users (e2e) - tenant scoping', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          dropSchema: true,
          entities: [User, Tenant],
          synchronize: true,
          subscribers: [TenantSubscriber],
        }),
        CommonModule,
        TypeOrmModule.forFeature([User, Tenant]),
        UsersModule,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');

    // apply tenant async context middleware for tests
    const tenantCtx = moduleRef.get(require('../src/common/tenant-context.service').TenantContextService);
    app.use((req, _res, next) => {
      const tenantId = (req.headers['x-tenant-id'] as string) || null;
      tenantCtx.run(tenantId, () => next());
    });

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('scopes users by tenant header', async () => {
    await request(app.getHttpServer())
      .post('/api/users')
      .set('x-tenant-id', 'tenant-a')
      .send({ email: 'a@t.com', password: 'pass' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/users')
      .set('x-tenant-id', 'tenant-b')
      .send({ email: 'b@t.com', password: 'pass' })
      .expect(201);

    const resA = await request(app.getHttpServer()).get('/api/users').set('x-tenant-id', 'tenant-a').expect(200);
    expect(resA.body).toHaveLength(1);
    expect(resA.body[0].email).toBe('a@t.com');

    const resB = await request(app.getHttpServer()).get('/api/users').set('x-tenant-id', 'tenant-b').expect(200);
    expect(resB.body).toHaveLength(1);
    expect(resB.body[0].email).toBe('b@t.com');
  });
});
