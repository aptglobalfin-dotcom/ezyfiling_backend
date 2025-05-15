import { Transform, Type } from "class-transformer";
import { IsArray, IsInt, IsMongoId, IsOptional, IsString, Max, Min } from "class-validator";

export enum paymentStatus{
    PAID="paid",
    UNPAID="unpaid"
}

export class GetClientInformationDto {
  @IsOptional()
  @IsString()
  startDate?: string; 

  @IsOptional()
  @IsString()
  endDate?: string; 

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
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

}
