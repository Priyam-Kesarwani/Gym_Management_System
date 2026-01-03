import { Controller, Get, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  async create(@Body() body: { email: string; password: string; role?: string }) {
    const { email, password, role } = body;
    return this.usersService.create(email, password, role);
  }

  @Get()
  async list() {
    return this.usersService.findAll();
  }
}