import { Module } from '@nestjs/common';
import { TasksService } from '../tasks/tasks.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService, TasksService],
  exports: [UsersService],
})
export class UsersModule {}
