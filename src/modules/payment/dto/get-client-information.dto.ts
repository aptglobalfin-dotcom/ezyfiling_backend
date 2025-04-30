import { Transform } from "class-transformer";
import { IsArray, IsMongoId, IsOptional, IsString } from "class-validator";

export enum paymentStatus{
    PAID="paid",
    UNPAID="unpaid"
}

export class GetClientInformationDto {
  @IsOptional()
  @IsString()
  createdAtFrom?: string; 

  @IsOptional()
  @IsString()
  createdAtTo?: string; 

 @IsOptional()
 @Transform(({ value }) =>
  typeof value === 'string' ? value.split(',') : value,
    )
 @IsArray()
 @IsMongoId({ each: true })
 serviceIds?: string[];

 @IsOptional()
 @IsString()
 paymentStatus?: paymentStatus; 

 @IsOptional()
 @IsMongoId()
 clientId?: string;

}
