import { PartnerStatus } from '../enums/document-types.enum';
import { ServiceType } from '../../service/enums';

export interface IQueryFilter {
  status?: PartnerStatus;
  services?: { $in: ServiceType[] };
  createdAt?: {
    $gte: Date;
    $lte: Date;
  };
}
