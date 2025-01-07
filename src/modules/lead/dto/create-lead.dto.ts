import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateLeadDto {
  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  // @IsMongoId()
  // @IsNotEmpty()
  // serviceId: string;
}
