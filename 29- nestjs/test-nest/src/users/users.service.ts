import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { User } from './entities/user.entity.js';

const users: User[] = [
  {
    id: 1,
    username: 'eyad',
    email: 'eyad@test.com',
    passwordHash: 'qwertyuio',
  },
];

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private db: NodePgDatabase) {}

  findOne(id: number) {
    return users.find((u) => u.id == id);
  }

  findByEmail(email: string) {
    return users.find((u) => u.email == email);
  }

  create(username: string, email: string, passwordHash: string) {
    const newUser = {
      username,
      email,
      passwordHash,
      id: Math.floor(Math.random() * 999999),
    };

    users.push(newUser);
    return newUser;
  }
}
