import {
  AuthenticationRegistry,
  JwtBearerProvider,
  JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<User> {
  constructor(
    private registery: AuthenticationRegistry,
    private userService: UsersService,
  ) {
    super();
    registery.registerProvider(this);
  }

  protected validate(claims: JwtClaims) {
    const sub = claims.sub;

    if (sub) {
      return this.userService.findOne(Number(sub));
    } else {
      return null;
    }
  }
}
