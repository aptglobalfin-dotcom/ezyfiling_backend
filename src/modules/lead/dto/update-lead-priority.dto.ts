import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateLeadPriorityDto {
  @IsBoolean()
  @IsNotEmpty()
  priority: boolean;
}
