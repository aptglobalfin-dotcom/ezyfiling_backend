import { Injectable, NotFoundException } from '@nestjs/common';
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
  PartnerStatus,
  inputType,
} from './enums/document-types.enum';
import { AttachmentService } from '../attachment/attachment.service';
import { MailService } from '../../services/mail/mail.service';
import { OrganizationUserService } from '../organization/services/org-user.service';
import { Role } from '../organization/schemas/role.schema';
import { Designation } from '../organization/schemas/designation.schema';
import { CreateOrgUserDto } from '../organization/dto/create-org-user.dto';
import { RoleName } from '../organization/enums/role-name.enum';
import { DesignationName } from '../organization/enums/designation.enum';

@Injectable()
export class PartnerOnboardingService {
  constructor(
    @InjectModel('PartnerOnboarding')
    private readonly partnerModel: Model<IPartnerOnboarding>,
    private readonly attachmentService: AttachmentService,
    private readonly mailService: MailService,
    private readonly orgUserService: OrganizationUserService,
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
    @InjectModel(Designation.name)
    private readonly designationModel: Model<Designation>,
  ) {}
  private readonly serviceRequirements = {
    [`${ServiceType.ITR_SERVICE} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.AADHAR,
          type: CertificateTypes.AADHAR,
          description: CertificateTypes.AADHAR,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.GST_REGISTRATION,
          type: CertificateTypes.GST_REGISTRATION,
          description: CertificateTypes.GST_REGISTRATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.ICAI_MEMBERSHIP,
          type: CertificateTypes.ICAI_MEMBERSHIP,
          description: CertificateTypes.ICAI_MEMBERSHIP,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.TAX_FILING_EXPERIENCE,
          type: ExperienceTypes.TAX_FILING_EXPERIENCE,
          description: ExperienceTypes.TAX_FILING_EXPERIENCE,
          inputType: inputType.TEXT,
        },
        {
          name: ExperienceTypes.CLIENT_PORTFOLIO,
          type: ExperienceTypes.CLIENT_PORTFOLIO,
          description: ExperienceTypes.CLIENT_PORTFOLIO,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.PROFESSIONAL_INSURANCE,
          type: LegalTypes.PROFESSIONAL_INSURANCE,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.SERVICE_AGREEMENT,
          type: LegalTypes.SERVICE_AGREEMENT,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
    [`${ServiceType.GST_FILING} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.GST_PRACTITIONER_ID,
          type: CertificateTypes.GST_PRACTITIONER_ID,
          description: CertificateTypes.GST_PRACTITIONER_ID,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          type: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          description: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.GST_REGISTRATION,
          type: CertificateTypes.GST_REGISTRATION,
          description: CertificateTypes.GST_REGISTRATION,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.GST_FILING_EXPERIENCE,
          type: ExperienceTypes.GST_FILING_EXPERIENCE,
          description: ExperienceTypes.GST_FILING_EXPERIENCE,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.NOC,
          type: LegalTypes.NOC,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
    [`${ServiceType.FEMA_COMPLIANCE_SERVICE} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.ICAI_MEMBERSHIP,
          type: CertificateTypes.ICAI_MEMBERSHIP,
          description: CertificateTypes.ICAI_MEMBERSHIP,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.RBI_FEMA_CERTIFICATION,
          type: CertificateTypes.RBI_FEMA_CERTIFICATION,
          description: CertificateTypes.RBI_FEMA_CERTIFICATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
          type: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
          description: CertificateTypes.LEGAL_PRACTICE_CERTIFICATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.FEMA_EXPERIENCE,
          type: ExperienceTypes.FEMA_EXPERIENCE,
          description: ExperienceTypes.FEMA_EXPERIENCE,
          inputType: inputType.TEXT,
        },
        {
          name: ExperienceTypes.FEMA_PROJECTS,
          type: ExperienceTypes.FEMA_PROJECTS,
          description: ExperienceTypes.FEMA_PROJECTS,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.ACCURACY_UNDERTAKING,
          type: LegalTypes.ACCURACY_UNDERTAKING,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
    [`${ServiceType.ROC_SERVICE} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.ICSI_MEMBERSHIP,
          type: CertificateTypes.ICSI_MEMBERSHIP,
          description: CertificateTypes.ICSI_MEMBERSHIP,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          type: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          description: CertificateTypes.ICAI_FIRM_REGISTRATION_NUMBER,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.ROC_EXPERTISE,
          type: ExperienceTypes.ROC_EXPERTISE,
          description: ExperienceTypes.ROC_EXPERTISE,
          inputType: inputType.DOC,
        },
        {
          name: ExperienceTypes.CLIENT_CASE_STUDIES,
          type: ExperienceTypes.CLIENT_CASE_STUDIES,
          description: ExperienceTypes.CLIENT_CASE_STUDIES,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.COMPANY_INCORPORATION,
          type: LegalTypes.COMPANY_INCORPORATION,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.COMMITMENT_LETTER,
          type: LegalTypes.COMMITMENT_LETTER,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
    [`${ServiceType.BUSINESS_SETUP} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          type: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          description: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.BUSINESS_REGISTRATION,
          type: CertificateTypes.BUSINESS_REGISTRATION,
          description: CertificateTypes.BUSINESS_REGISTRATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          type: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          description: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          inputType: inputType.TEXT,
        },
        {
          name: ExperienceTypes.CASE_STUDIES,
          type: ExperienceTypes.CASE_STUDIES,
          description: ExperienceTypes.CASE_STUDIES,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.NDA,
          type: LegalTypes.NDA,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
    [`${ServiceType.BUSINESS_CONSULTING_SERVICES} Partners`]: {
      certificate: [
        {
          name: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          type: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          description: CertificateTypes.FINANCIAL_CONSULTING_CERTIFICATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.BUSINESS_REGISTRATION,
          type: CertificateTypes.BUSINESS_REGISTRATION,
          description: CertificateTypes.BUSINESS_REGISTRATION,
          inputType: inputType.TEXT,
        },
        {
          name: CertificateTypes.PAN_CARD,
          type: CertificateTypes.PAN_CARD,
          description: CertificateTypes.PAN_CARD,
          inputType: inputType.TEXT,
        },
      ],
      experience: [
        {
          name: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          type: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          description: ExperienceTypes.BUSINESS_ADVISORY_EXPERIENCE,
          inputType: inputType.TEXT,
        },
        {
          name: ExperienceTypes.CASE_STUDIES,
          type: ExperienceTypes.CASE_STUDIES,
          description: ExperienceTypes.CASE_STUDIES,
          inputType: inputType.DOC,
        },
      ],
      legal: [
        {
          name: LegalTypes.ID_PROOF,
          type: LegalTypes.ID_PROOF,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
        {
          name: LegalTypes.NDA,
          type: LegalTypes.NDA,
          description: 'File format should be PDF and should not exceed 5MB.',
          inputType: inputType.DOC,
        },
      ],
    },
  };

  async findAllUsers() {
    const partners = await this.partnerModel
      .find()
      .sort({ createdAt: 'desc' })
      .exec();

    return getSuccessResponse({ partners }, HttpResponseMessage.OK);
  }

  async findById(id: string) {
    const partner = await this.partnerModel
      .findById(id)
      .populate({
        path: 'panCardAttachmentId',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .populate({
        path: 'aadharCardAttachmentId',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .populate({
        path: 'legal.companyOrPersonalProfileAttachmentId',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .populate({
        path: 'gstDetails.gstAttachmentId',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .populate({
        path: 'paymentDetails.cancelChequeAttachmentId',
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
    partner.percentageShare = updateStatusDto?.percentageShare;
    partner.hourlyRate = updateStatusDto?.hourlyRate;
    await partner.save();
    if (
      updateStatusDto.status === PartnerStatus.REJECTED ||
      updateStatusDto.status === PartnerStatus.VERIFIED
    ) {
      try {
        this.mailService.sendPartnerStatusEmail(
          partner.email,
          partner.fullName,
          updateStatusDto.status === PartnerStatus.VERIFIED
            ? 'Approved'
            : 'Rejected',
        );
      } catch (error) {
        console.log('Failed to send rejection email:', error);
      }
    }
    if (updateStatusDto.status === PartnerStatus.VERIFIED) {
      try {
        const partnerRole = await this.roleModel.findOne({
          name: RoleName.PARTNERS,
        });
        const partnerDesignation = await this.designationModel.findOne({
          name: DesignationName.PARTNERS,
        });

        if (!partnerRole || !partnerDesignation) {
          throw new Error('Partner role or designation not found');
        }

        const createOrgUserDto: CreateOrgUserDto = {
          name: partner.fullName,
          email: partner.email,
          phone: partner.phoneNumber,
          countryIds: partner.countryIds,
          state: partner.state,
          roleId: partnerRole.id,
          designationId: partnerDesignation.id,
          serviceIds: partner.serviceIds,
          hourlyRate: partner.hourlyRate,
          percentageShare: partner.percentageShare,
          isActive: true,
          reportingManagerId: updateStatusDto.reportingManagerId,
        };

        await this.orgUserService.createUser(createOrgUserDto);
      } catch (error) {
        console.log('Failed to add organisation user:', error);
      }
    }
    return getSuccessResponse(partner, HttpResponseMessage.OK);
  }

  async create(createPartnerDto: CreatePartnerDto) {
    // const allRequirements = this.getRequirements(
    //   createPartnerDto.country,
    //   createPartnerDto.services,
    // );
    // if (!allRequirements) {
    //   throw new BadRequestException('Invalid country or service selection');
    // }

    const hashedpassword = await bcrypt.hash('superadmin@123', 10);

    // this.validateMandatoryFields(createPartnerDto);
    // await this.validateDocumentRequirements(createPartnerDto, allRequirements);
    // // Validate attachments for legal documents
    // for (const legalDoc of createPartnerDto.legal) {
    //   await this.attachmentService.validateAttachments(legalDoc.attachments);
    // }

    const partnerData = {
      ...createPartnerDto,
      password: hashedpassword,
      status: PartnerStatus.UNVERIFIED,
      submissionDate: new Date(),
      lastUpdated: new Date(),
    };
    // Send welcome email
    try {
      this.mailService.sendPartnerWelcomeEmail(
        createPartnerDto.email,
        createPartnerDto.fullName,
      );
    } catch (error) {
      console.log('Failed to send welcome email:', error);
    }
    const createdPartner = new this.partnerModel(partnerData);
    const savedPartner = await createdPartner.save();

    return getSuccessResponse(savedPartner, HttpResponseMessage.CREATED);
  }

  // private validateMandatoryFields(dto: CreatePartnerDto) {
  //   if (!dto.fullName || !dto.email || !dto.phoneNumber) {
  //     throw new BadRequestException('Missing mandatory fields');
  //   }
  // }

  // private async validateDocumentRequirements(
  //   dto: CreatePartnerDto,
  //   requirements: any,
  // ) {
  //   await Promise.all([
  //     this.validateCertificates(dto.certificate, requirements.certificate),
  //     this.validateExperience(dto.experience, requirements.experience),
  //     this.validateLegal(dto.legal, requirements.legal),
  //   ]);
  // }

  // private validateCertificates(certificates: any[], requirements: any[]) {
  //   if (!certificates || !Array.isArray(certificates)) {
  //     throw new BadRequestException(
  //       'Certificates must be provided as an array',
  //     );
  //   }

  //   requirements.forEach((required) => {
  //     const found = certificates.some((cert) => cert.type === required.type);
  //     if (!found) {
  //       throw new BadRequestException(
  //         `Missing required certificate: ${required.type}`,
  //       );
  //     }
  //   });
  // }

  // private validateExperience(experience: any[], requirements: any[]) {
  //   if (!experience || !Array.isArray(experience)) {
  //     throw new BadRequestException(
  //       'Experience documents must be provided as an array',
  //     );
  //   }

  //   requirements.forEach((required) => {
  //     const found = experience.some((exp) => exp.type === required.type);
  //     if (!found) {
  //       throw new BadRequestException(
  //         `Missing required experience document: ${required.type}`,
  //       );
  //     }
  //   });
  // }

  // private validateLegal(legal: any[], requirements: any[]) {
  //   if (!legal || !Array.isArray(legal)) {
  //     throw new BadRequestException(
  //       'Legal documents must be provided as an array',
  //     );
  //   }

  //   requirements.forEach((required) => {
  //     const found = legal.some((doc) => doc.type === required.type);
  //     if (!found) {
  //       throw new BadRequestException(
  //         `Missing required legal document: ${required.type}`,
  //       );
  //     }
  //   });
  // }

  async findAll({
    page = 1,
    limit = 10,
    status,
    services,
    year,
    search,
    orderBy,
    countryIds,
  }: PartnerFilterDto) {
    const query: IQueryFilter = {};

    if (status) {
      query.status = status;
    }

    if (services?.length) {
      query.services = { $in: services };
    }
    if (countryIds?.length) {
      query.countryIds = { $in: countryIds };
    }

    if (year) {
      query.createdAt = {
        $gte: new Date(year, 0, 1),
        $lte: new Date(year, 11, 31),
      };
    }

    if (search) {
      const matchingIds = await this.partnerModel
        .find()
        .select('_id')
        .where('_id')
        .exists(true)
        .exec()
        .then((docs) =>
          docs
            .filter((doc) => doc._id.toString().includes(search))
            .map((doc) => doc._id),
        );

      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { _id: { $in: matchingIds } },
      ];
    }

    const skip = (page - 1) * limit;

  // Create a base query without status filter to use for status-specific counts
  const baseQueryForCounts = { ...query };
  delete baseQueryForCounts.status; // Remove status filter if present

    const [partners, total, totalPartners, 
      verifiedPartners, 
      unverifiedPartners, 
      rejectedPartners] = await Promise.all([
      this.partnerModel
        .find(query)
        .populate({
          path: 'panCardAttachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
        })
        .populate({
          path: 'aadharCardAttachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
        })
        .populate({
          path: 'legal.companyOrPersonalProfileAttachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
        })
        .populate({
          path: 'gstDetails.gstAttachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
        })
        .populate({
          path: 'paymentDetails.cancelChequeAttachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
        })
        .sort({ createdAt: orderBy })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.partnerModel.countDocuments(query),
      this.partnerModel.countDocuments(baseQueryForCounts), // Total partners
      this.partnerModel.countDocuments({...baseQueryForCounts, status: PartnerStatus.VERIFIED }), // Verified partners
      this.partnerModel.countDocuments({...baseQueryForCounts, status: PartnerStatus.UNVERIFIED }), // Unverified partners
      this.partnerModel.countDocuments({...baseQueryForCounts, status: PartnerStatus.REJECTED }), // Rejected partners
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
        counts: {
          totalPartners,
          verifiedPartners,
          unverifiedPartners,
          rejectedPartners,
        }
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
        if (serviceReqs) {
          serviceReqs.certificate.forEach((cert) => {
            // Check if item with same type already exists
            if (
              ![...requirements.certificate].some(
                (existing) => existing.type === cert.type,
              )
            ) {
              requirements.certificate.add(cert);
            }
          });
          serviceReqs.experience.forEach((exp) => {
            if (
              ![...requirements.experience].some(
                (existing) => existing.type === exp.type,
              )
            ) {
              requirements.experience.add(exp);
            }
          });
          serviceReqs.legal.forEach((legal) => {
            if (
              ![...requirements.legal].some(
                (existing) => existing.type === legal.type,
              )
            ) {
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
