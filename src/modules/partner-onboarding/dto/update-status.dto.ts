import {
  IsNotEmpty,
  IsString,
  IsIn,
  ValidateIf,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class UpdateStatusDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['verified', 'rejected'])
  status: string;

  @ValidateIf((o) => o.status === 'rejected')
  @IsNotEmpty()
  @IsString()
  comments: string;

  @IsNumber()
  @IsOptional()
  hourlyRate: number;

  @IsNumber()
  @IsOptional()
  percentageShare: number;

  @IsString()
  @IsNotEmpty()
  reportingManagerId: string;
}
