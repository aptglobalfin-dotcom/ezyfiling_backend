import { IsMongoId, IsNotEmpty } from 'class-validator';

export class GetPlanDto {
  @IsMongoId()
  @IsNotEmpty()
  planId: string;
}
