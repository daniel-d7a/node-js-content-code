import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthProvider } from './jwt-auth.provider.js';
import { UsersService } from '../users/users.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtAuthProvider, UsersService],
})
export class AuthModule {}
