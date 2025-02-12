import { IsString } from 'class-validator';

export class ResetPasswordWithTokenDto {
  @IsString()
  newPassword: string;
}
