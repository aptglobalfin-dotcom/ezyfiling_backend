import { IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { Types } from 'mongoose';

export class GetServicesByCountryIdsDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((c) => new Types.ObjectId(c.trim()));
    }
    return value;
  })
  countryIds: Types.ObjectId[];
}
