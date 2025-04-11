import { IsString, IsEnum } from 'class-validator';
import { ServiceType, CountryIdentifier } from '../../service/enums';

export class GetPartnerRequirementsDto {
  @IsString()
  country: CountryIdentifier;

  @IsEnum(ServiceType)
  services: ServiceType;
}
