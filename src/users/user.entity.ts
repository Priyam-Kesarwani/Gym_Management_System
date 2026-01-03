import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';

export enum Role {
  Owner = 'owner',
  Trainer = 'trainer',
  Member = 'member',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  // use a varchar for portability across sqlite/postgres in tests
  @Column({ type: 'varchar', default: Role.Member })
  role: Role;

  // tenantId stored explicitly for fast filtering and joins
  @Column({ type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.users, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @CreateDateColumn()
  createdAt: Date;
}
