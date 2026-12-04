import { IsEmail, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @MinLength(1)
  @MaxLength(100)
  username: string;

  @IsEmail()
  email:string
}
