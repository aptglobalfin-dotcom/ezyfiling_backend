import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { UserType } from '../../lead/enums';

export class GetServicesDto {
  @IsNotEmpty()
  @IsString()
  @IsEnum(UserType)
  userType: UserType;
}
