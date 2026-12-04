import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TasksService } from '../tasks/tasks.service.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly tasksService: TasksService,
  ) {}

  @Get('/:id/tasks')
  userTasks(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.byUser(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }
}
