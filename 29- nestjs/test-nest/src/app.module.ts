import { MiddlewareConsumer, Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AuthorsModule } from './authors/authors.module.js';
import { BooksModule } from './books/books.module.js';
import { relations } from './db/relations.js';
import { LoggerMiddleware } from './logger/logger.middleware.js';
import { TasksModule } from './tasks/tasks.module.js';
import { UsersModule } from './users/users.module.js';

process.loadEnvFile();

@Module({
  imports: [
    TasksModule,
    UsersModule,
    // AuthenticationModule.forRootAsync({
    //   useFactory: () => ({
    //     accessToken: {
    //       key: 'myjwtsecretasjlkdfhkajshdgfkjahsdgfjkhasgdfjkhasdgf',
    //       ttl: '15m',
    //     },
    //     refreshToken: { ttl: '1h' },
    //   }),
    // }),
    DrizzleModule.forRoot({
      drizzle,
      connection: process.env.DATABASE_URL!,
      relations,
    }),
    BooksModule,
    AuthorsModule,
    // AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
