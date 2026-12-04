import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { BadRequestException, Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private passwordHasher: PasswordHasher,
    private tokenService: TokenService,
  ) {}

  async login(body: LoginDto) {
    const existing = this.userService.findByEmail(body.email);

    const isValid = await this.passwordHasher.verify(
      body.password,
      existing?.passwordHash,
    );

    if (!isValid || !existing) {
      throw new BadRequestException('wrong email or password');
    }

    const tokens = await this.tokenService.issue(String(existing.id));

    console.log(tokens);

    return tokens;
  }

  async register(body: RegisterDto) {
    const existing = this.userService.findByEmail(body.email);

    if (existing) {
      throw new BadRequestException('email already exists');
    }

    const passwordHash = await this.passwordHasher.hash(body.password);

    const user = this.userService.create(
      body.username,
      body.email,
      passwordHash,
    );

    const tokens = await this.tokenService.issue(String(user.id));

    console.log(tokens);

    return tokens;
  }

  async logout(body: RefreshTokenDto) {
    return await this.tokenService.revoke(body.refreshToken);
  }
}
