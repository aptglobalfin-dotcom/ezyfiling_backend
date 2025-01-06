import { IsString, IsEnum, IsArray } from 'class-validator';
import { ServiceType, CountryIdentifier } from '../../service/enums';

export class GetRequirementsDto {
  @IsString()
  @IsEnum(CountryIdentifier)
  country: CountryIdentifier;

  @IsArray()
  @IsEnum(ServiceType, { each: true })
  services: ServiceType[];
}
