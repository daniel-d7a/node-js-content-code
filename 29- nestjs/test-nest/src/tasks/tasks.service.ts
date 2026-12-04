import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

let tasks = [
  { id: 1, title: 'make lunch', done: true, user_id: 1 },
  { id: 2, title: 'play game', done: false, user_id: 1 },
  { id: 3, title: 'study', done: false, user_id: 2 },
];

@Injectable()
export class TasksService {
  create(createTaskDto: CreateTaskDto) {
    tasks.push({
      ...createTaskDto,
      id: Math.max(...tasks.map((t) => t.id)) + 1,
    });
    return { ok: true };
  }

  byUser(user_id: number) {
    return tasks.filter((t) => t.user_id === user_id);
  }

  findAll() {
    return tasks;
  }

  findOne(id: number) {
    return tasks.find((t) => t.id === id);
  }

  update(id: number, updateTaskDto: UpdateTaskDto) {
    const oldTask = this.findOne(id);
    tasks = tasks.map((t) => {
      if (t.id !== id) {
        return t;
      } else {
        return { ...t, ...updateTaskDto };
      }
    });
    return { ok: true };
  }

  remove(id: number) {
    tasks = tasks.filter((t) => t.id !== id);
    return;
  }
}
