import { Body, Controller, Get, Post } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { relations } from '../db/relations.js';
import { authors } from '../db/schema.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';

@Controller('authors')
export class AuthorsController {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase<typeof relations>,
  ) {}

  @Get()
  async getAll() {
    try {
      const data = await this.db.query.authors.findMany({});
      return data;
    } catch (e: unknown) {
      console.log(e);
    }
  }

  @Post()
  async createAuthor(@Body() body: CreateAuthorDto) {
    return await this.db.insert(authors).values(body).returning();
  }
}
