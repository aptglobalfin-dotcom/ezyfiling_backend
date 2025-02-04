import { IsString, MinLength, Matches } from 'class-validator';

export class ResetPasswordWithTokenDto {
  @IsString()
  newPassword: string;
}
