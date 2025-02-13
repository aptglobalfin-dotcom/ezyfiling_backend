import { PartnerStatus } from '../enums/document-types.enum';
import { ServiceType } from '../../service/enums';

export interface IQueryFilter {
  countryIds?: { $in: string[]; };
  status?: PartnerStatus;
  services?: { $in: ServiceType[] };
  createdAt?: {
    $gte: Date;
    $lte: Date;
  };
  $or?: [
    { fullName: { $regex: string; $options: string } },
    { _id: { $in: any[] | string | null } },
  ];
}
