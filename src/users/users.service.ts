import { Injectable } from '@nestjs/common';
import { TenantRepositoryFactory } from '../common/tenant-repository.factory';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private repo;
  constructor(private tenantRepoFactory: TenantRepositoryFactory) {
    this.repo = this.tenantRepoFactory.getRepo(User);
  }

  async create(email: string, password: string, role: string = 'member') {
    const hashed = await bcrypt.hash(password, 10);
    const user = this.repo.repo.create({ email, password: hashed, role });
    return this.repo.save(user);
  }

  async findAll() {
    return this.repo.find();
  }

  async findOneById(id: string) {
    return this.repo.findOneById(id);
  }
}