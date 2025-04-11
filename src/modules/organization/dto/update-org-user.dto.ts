import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateOrgUserDto } from './create-org-user.dto';

export class UpdateOrgUserDto extends PartialType(
  OmitType(CreateOrgUserDto, ['isActive'] as const),
) {}
