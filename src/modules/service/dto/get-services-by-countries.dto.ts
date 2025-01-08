import { IsArray, IsEnum } from 'class-validator';
import { CountryIdentifier } from '../enums';
import { Transform } from 'class-transformer';

export class GetServicesByCountryDto {
  @IsArray()
  @IsEnum(CountryIdentifier, { each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((c) => c.trim());
    }
    return value;
  })
  countryIdentifiers: CountryIdentifier[];
}
