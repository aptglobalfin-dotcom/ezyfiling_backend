import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IPartnerOnboarding } from './interfaces/partner-onboarding.interface';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { PartnerFilterDto } from './dto/partner-filter.dto';
import { IQueryFilter } from './interfaces/query-filter.interface';
import { ServiceType } from '../service/enums';
import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { getSuccessResponse } from '../../utils/response/success.response';
import {
  CertificateTypes,
  ExperienceTypes,
  LegalTypes,
  PartnerStatus
} from './enums/document-types.enum';
import { AttachmentService } from '../attachment/attachment.service';

@Injectable()
export class PartnerOnboardingService {
  constructor(
    @InjectModel('PartnerOnboarding')
    private readonly partnerModel: Model<IPartnerOnboarding>,
    private readonly attachmentService: AttachmentService,
  ) {}
  private readonly serviceRequirements = {
    [`${ServiceType.TAX_FILING} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.AADHAR,
          type: CertificateTypes.AADHAR,
          description: CertificateTypes.AADHAR,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
        },
        {
          name: CertificateTypes.GST_REGISTRATION,
          type: CertificateTypes.GST_REGISTRATION,
          description: CertificateTypes.GST_REGISTRATION,
        },
        {
          name: CertificateTypes.ICAI_MEMBERSHIP,
          type: CertificateTypes.ICAI_MEMBERSHIP,
          description: CertificateTypes.ICAI_MEMBERSHIP,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.TAX_FILING_EXPERIENCE,
          type: ExperienceTypes.TAX_FILING_EXPERIENCE,
          description: ExperienceTypes.TAX_FILING_EXPERIENCE,
        },
        {
          name: ExperienceTypes.CLIENT_PORTFOLIO,
          type: ExperienceTypes.CLIENT_PORTFOLIO,
          description: ExperienceTypes.CLIENT_PORTFOLIO,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.PROFESSIONAL_INSURANCE,
          type: LegalTypes.PROFESSIONAL_INSURANCE,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.SERVICE_AGREEMENT,
          type: LegalTypes.SERVICE_AGREEMENT,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
      ],
    },
    [`${ServiceType.GST_FILING} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.GST_PRACTITIONER_ID,
          type: CertificateTypes.GST_PRACTITIONER_ID,
          description: CertificateTypes.GST_PRACTITIONER_ID,
        },
        {
          name: CertificateTypes.ICAI_REGISTRATION,
          type: CertificateTypes.ICAI_REGISTRATION,
          description: CertificateTypes.ICAI_REGISTRATION,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
        },
        {
          name: CertificateTypes.GST_REGISTRATION,
          type: CertificateTypes.GST_REGISTRATION,
          description: CertificateTypes.GST_REGISTRATION,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.GST_FILING_EXPERIENCE,
          type: ExperienceTypes.GST_FILING_EXPERIENCE,
          description: ExperienceTypes.GST_FILING_EXPERIENCE,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.NOC,
          type: LegalTypes.NOC,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
      ],
    },
    [`${ServiceType.FEMA_COMPLIANCE} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.ICAI_MEMBERSHIP,
          type: CertificateTypes.ICAI_MEMBERSHIP,
          description: CertificateTypes.ICAI_MEMBERSHIP,
        },
        {
          name: CertificateTypes.RBI_FEMA_CERTIFICATION,
          type: CertificateTypes.RBI_FEMA_CERTIFICATION,
          description: CertificateTypes.RBI_FEMA_CERTIFICATION,
        },
        {
          name: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
          type: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
          description: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.FEMA_EXPERIENCE,
          type: ExperienceTypes.FEMA_EXPERIENCE,
          description: ExperienceTypes.FEMA_EXPERIENCE,
        },
        {
          name: ExperienceTypes.FEMA_PROJECTS,
          type: ExperienceTypes.FEMA_PROJECTS,
          description: ExperienceTypes.FEMA_PROJECTS,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.ACCURACY_UNDERTAKING,
          type: LegalTypes.ACCURACY_UNDERTAKING,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
      ],
    },
    [`${ServiceType.ROC_SERVICES} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.ICSI_MEMBERSHIP,
          type: CertificateTypes.ICSI_MEMBERSHIP,
          description: CertificateTypes.ICSI_MEMBERSHIP,
        },
        {
          name: CertificateTypes.ICAI_REGISTRATION,
          type: CertificateTypes.ICAI_REGISTRATION,
          description: CertificateTypes.ICAI_REGISTRATION,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.ROC_EXPERTISE,
          type: ExperienceTypes.ROC_EXPERTISE,
          description: ExperienceTypes.ROC_EXPERTISE,
        },
        {
          name: ExperienceTypes.CLIENT_CASE_STUDIES,
          type: ExperienceTypes.CLIENT_CASE_STUDIES,
          description: ExperienceTypes.CLIENT_CASE_STUDIES,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.COMPANY_INCORPORATION,
          type: LegalTypes.COMPANY_INCORPORATION,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.COMMITMENT_LETTER,
          type: LegalTypes.COMMITMENT_LETTER,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
      ],
    },
    [`${ServiceType.BUSINESS_ADVISORY} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          type: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          description: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
        },
        {
          name: CertificateTypes.BUSINESS_REGISTRATION,
          type: CertificateTypes.BUSINESS_REGISTRATION,
          description: CertificateTypes.BUSINESS_REGISTRATION,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          type: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          description: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
        },
        {
          name: ExperienceTypes.CASE_STUDIES,
          type: ExperienceTypes.CASE_STUDIES,
          description: ExperienceTypes.CASE_STUDIES,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
        {
          name: LegalTypes.NDA,
          type: LegalTypes.NDA,
          description: 'File format should be PDF and should not exceed 5MB.',
        },
      ],
    },
  };


  async findAllUsers() {
    const partners = await this.partnerModel
    .find()
    .sort({ createdAt: 'desc' })
    .exec();

  return getSuccessResponse(
    { partners },
    HttpResponseMessage.OK,
  );
    
  }

  async findById(id: string) {
    const partner = await this.partnerModel
      .findById(id)
      .populate({
        path: 'legal.attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .populate({
        path: 'experience.Upload_Portfolio',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .exec();
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }
    return getSuccessResponse(partner, HttpResponseMessage.OK);
  }

  async updateStatus(id: string, updateStatusDto: UpdateStatusDto) {
    const partner = await this.partnerModel.findById(id).exec();
    if (!partner) {
      throw new NotFoundException('Partner not found');
    }
    partner.status = updateStatusDto.status;
    partner.comments = updateStatusDto.comments;
    await partner.save();
    return getSuccessResponse(partner, HttpResponseMessage.OK);
  }

  async create(createPartnerDto: CreatePartnerDto) {
    const allRequirements = this.getRequirements(
      createPartnerDto.country,
      createPartnerDto.services,
    );
    if (!allRequirements) {
      throw new BadRequestException('Invalid country or service selection');
    }

    const hashedpassword = await bcrypt.hash(createPartnerDto.password, 10);

    this.validateMandatoryFields(createPartnerDto);
    await this.validateDocumentRequirements(createPartnerDto, allRequirements);
    // Validate attachments for legal documents
    for (const legalDoc of createPartnerDto.legal) {
      await this.attachmentService.validateAttachments(legalDoc.attachments);
    }

    const partnerData = {
      ...createPartnerDto,
      password: hashedpassword,
      status: PartnerStatus.UNVERIFIED,
      submissionDate: new Date(),
      lastUpdated: new Date(),
    };

    const createdPartner = new this.partnerModel(partnerData);
    const savedPartner = await createdPartner.save();

    return getSuccessResponse(savedPartner, HttpResponseMessage.CREATED);
  }

  private validateMandatoryFields(dto: CreatePartnerDto) {
    if (!dto.fullName || !dto.email || !dto.phoneNumber) {
      throw new BadRequestException('Missing mandatory fields');
    }
  }

  private async validateDocumentRequirements(
    dto: CreatePartnerDto,
    requirements: any,
  ) {
    await Promise.all([
      this.validateCertificates(dto.certificate, requirements.certificate),
      this.validateExperience(dto.experience, requirements.experience),
      this.validateLegal(dto.legal, requirements.legal),
    ]);
  }

  private validateCertificates(certificates: any[], requirements: any[]) {
    if (!certificates || !Array.isArray(certificates)) {
      throw new BadRequestException(
        'Certificates must be provided as an array',
      );
    }

    requirements.forEach((required) => {
      const found = certificates.some((cert) => cert.type === required.type);
      if (!found) {
        throw new BadRequestException(
          `Missing required certificate: ${required.type}`,
        );
      }
    });
  }

  private validateExperience(experience: any[], requirements: any[]) {
    if (!experience || !Array.isArray(experience)) {
      throw new BadRequestException(
        'Experience documents must be provided as an array',
      );
    }

    requirements.forEach((required) => {
      const found = experience.some((exp) => exp.type === required.type);
      if (!found) {
        throw new BadRequestException(
          `Missing required experience document: ${required.type}`,
        );
      }
    });
  }

  private validateLegal(legal: any[], requirements: any[]) {
    if (!legal || !Array.isArray(legal)) {
      throw new BadRequestException(
        'Legal documents must be provided as an array',
      );
    }

    requirements.forEach((required) => {
      const found = legal.some((doc) => doc.type === required.type);
      if (!found) {
        throw new BadRequestException(
          `Missing required legal document: ${required.type}`,
        );
      }
    });
  }

  async findAll({ page = 1, limit = 10,status, services, year,search,orderBy }: PartnerFilterDto) { 
    const skip = (page - 1) * limit;

  
    const query:IQueryFilter = {};
  
    if (status) {
      query.status = status;
    }
  
    if (services?.length) {
      query.services = { $in: services };
    }
  
    if (year) {
      query.createdAt = {
        $gte: new Date(year, 0, 1),
        $lte: new Date(year, 11, 31)
      };
    }
      // Add search filter
  if (search) {
    const matchingIds = await this.partnerModel
    .find()
    .select('_id')
    .where('_id')
    .exists(true)
    .exec()
    .then(docs => docs
      .filter(doc => doc._id.toString().includes(search))
      .map(doc => doc._id)
    );

  query.$or = [
    { fullName: { $regex: search, $options: 'i' } },
    { _id: { $in: matchingIds } }
  ];
  }

    const [partners, total] = await Promise.all([
      this.partnerModel
        .find(query)
        .sort({ createdAt:orderBy })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.partnerModel.countDocuments(),
    ]);

    return getSuccessResponse(
      {
        partners,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      HttpResponseMessage.OK,
    );
  }

  getRequirements(country: string, services: ServiceType[]): any {
    if (country.toLowerCase() === 'india') {
      const requirements = {
        certificate: new Set<{ type: string }>(),
        experience: new Set<{ type: string }>(),
        legal: new Set<{ type: string }>(),
      };

      services.forEach((service) => {
        const serviceKey = `${service} Partners`;
        const serviceReqs = this.serviceRequirements[serviceKey];
        console.log("legal", requirements.legal);
        if (serviceReqs) {
          serviceReqs.certificate.forEach((cert) => {
            // Check if item with same type already exists
            if (![...requirements.certificate].some(existing => existing.type === cert.type)) {
              requirements.certificate.add(cert);
            }
          });
          serviceReqs.experience.forEach((exp) => {
            if (![...requirements.experience].some(existing => existing.type === exp.type)) {
              requirements.experience.add(exp);
            }
          });
          serviceReqs.legal.forEach((legal) => {
            if (![...requirements.legal].some(existing => existing.type === legal.type)) {
              requirements.legal.add(legal);
            }
          });
        }
      });

      return {
        certificate: Array.from(requirements.certificate),
        experience: Array.from(requirements.experience),
        legal: Array.from(requirements.legal),
      };
    }
    return null;
  }
}