import { IsBoolean, IsInt, MinLength } from 'class-validator';

export class CreateTaskDto {

  @MinLength(1)
  title: string;

  @IsBoolean()
  done: boolean;

  @IsInt()
  user_id:number
}
