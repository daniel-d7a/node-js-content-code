import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Post } from '@nestjs/common';
import { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @Public()
  async login(@Body() body: LoginDto) {
    return await this.authService.login(body);
  }

  @Post('register')
  @Public()
  async register(@Body() body: RegisterDto) {
    return await this.authService.register(body);
  }

  @Post('logout')
  async logout(@Body() body: RefreshTokenDto, @CurrentUser() user: User) {
    return await this.authService.logout(body);
  }
}
