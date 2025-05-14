import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, ClientSession, PipelineStage } from 'mongoose';
import { Lead } from './schemas/lead.schema';
import { LeadChat } from './schemas/lead-chat.schema';
import { LeadTimeline } from './schemas/lead-timeline.schema';
import {
  DocumentStatus,
  WipLeadStatus,
  LeadType,
  UserType,
  NewLeadStatus,
} from './enums';
import { LeadTimelineAction } from './enums';
import { LeadFilterDto } from './dto/lead-filter.dto';
import { UploadLeadDocsDto } from './dto/upload-lead-docs.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { ReassignLeadDto } from './dto/reassign-lead.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { LeadDocument } from './schemas/document.schema';
import { VerifyDocumentDto } from './dto/verify-document.dto';
import { RoleName } from '../organization/enums/role-name.enum';
import { OrganizationUserService } from '../organization/services/org-user.service';
import {
  CountryCode,
  PlanType,
  PriceType,
  ServiceCode,
  DocumentInputType,
} from '../service/enums';
import { ServicePlanService } from '../service/services/service.service';
import { CreateLeadChatDto } from './dto/create-lead-chat.dto';
import { GetMyLeadDto } from './dto/get-my-lead';
import { UpdateLeadPriorityDto } from './dto/update-lead-priority.dto';
import { PaymentStatus, TimeAggregation } from '../payment/enums';
import { IPaymentTimelineMetadata } from '../payment/interfaces/payment-timeline-metadata.interface';
import { LeadAnalyticsDto } from './dto/lead-analytics.dto';
import { PlanResponse } from '../../common/interfaces/plan-response.interface';
import { AnalyticsDto, AnalyticsType } from './dto/analytics.dto';
import { Ticket } from '../ticket/schemas/ticket.schema';
import { calculateTat } from 'src/utils/tat';
import { PaymentService } from '../payment/payment.service';
import { UserService } from '../user/services/user.service';
import { MailService } from '../../services/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { TicketStatus } from '../../common/enums/ticket.enum';
import { CONSTANTS,formatPlanName } from '../../utils/format/format.plan.name';
import { ChatGateway } from '../../services/socket/chat.gateway';
@Injectable()
export class LeadService {
  private readonly logger: Logger = new Logger(LeadService.name);
  constructor(
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(LeadChat.name) private leadChatModel: Model<LeadChat>,
    @InjectModel(LeadTimeline.name) private timelineModel: Model<LeadTimeline>,
    @InjectModel(LeadDocument.name)
    private leadDocumentModel: Model<LeadDocument>,
    @Inject(forwardRef(() => OrganizationUserService))
    private readonly orgUserService: OrganizationUserService,
    @Inject(forwardRef(() => ServicePlanService))
    private readonly servicePlanService: ServicePlanService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => MailService))
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly chatGateway: ChatGateway,
  ) {}

  private async generateLeadNo(
    countryCode: CountryCode = CountryCode.INDIA,
    serviceCode: ServiceCode = ServiceCode.ITR_SERVICE,
  ): Promise<string> {
    const date = new Date();

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();

    // Generate random 6 digit number
    const randomNum = Math.floor(100000 + Math.random() * 900000);

    return `${countryCode}/${serviceCode}/${day}${month}${year}/${randomNum}`;
  }

  async createLead(createLeadDto: CreateLeadDto, userId: string) {
    const plan: PlanResponse = await this.servicePlanService.getPlanById(
      createLeadDto.planId,
    );

    // Determine lead type based on plan price type
    const leadType =
      plan.data.priceType === PriceType.FIXED ? LeadType.WIP : LeadType.NEW;

    const countries = plan?.data?.service?.countries;
    let countryCode = CountryCode.INDIA;
    if (countries.length > 0) {
      countryCode = countries[0].code as CountryCode;
    }
    const leadId = await this.generateLeadNo(
      countryCode,
      ServiceCode[plan?.data?.service?.name],
    );
    const session = await this.leadModel.startSession();
    session.startTransaction();

    try {
      let startDate = new Date();
      if (createLeadDto.startDate) {
        startDate = new Date(createLeadDto.startDate);
      }
      const endDate = new Date(startDate);

      // Only calculate endDate if planDuration exists
      if (plan.data.planDuration) {
        endDate.setUTCMonth(startDate.getUTCMonth() + plan.data.planDuration);
      }

      const lead = new this.leadModel({
        type: leadType,
        plan: new Types.ObjectId(createLeadDto.planId),
        leadNo: leadId,
        payment: createLeadDto.payment_id
          ? new Types.ObjectId(createLeadDto.payment_id)
          : null,
        createdBy: new Types.ObjectId(userId),
        startDate: startDate.toISOString(),
        endDate: plan.data.planDuration ? endDate.toISOString() : null,
        status:
          leadType === LeadType.WIP
            ? WipLeadStatus.FIRST_REVIEW
            : NewLeadStatus.OPEN,
        questionAnswers: createLeadDto.questionAnswers,
      });

      await lead.save({ session });

      // Update payment's lead if payment_id exists
      if (createLeadDto.payment_id) {
        await this.paymentService.updatePaymentLeads(
          createLeadDto.payment_id,
          lead.id,
        );
      }

      // Create timeline entry
      await this.createTimelineEntry(
        {
          lead: lead.id,
          leadType: leadType,
          action:
            leadType === LeadType.WIP
              ? LeadTimelineAction.WIP_LEAD_CREATED
              : LeadTimelineAction.NEW_LEAD_CREATED,
          performedBy: new Types.ObjectId(userId),
          performedByType: UserType.USER,
          metadata: {
            plan: createLeadDto.planId,
          },
        },
        session,
      );

      if (plan.data.planDuration) {
        // Create a single timeline entry for plan duration
        await this.createTimelineEntry(
          {
            lead: lead.id,
            leadType: leadType,
            action: LeadTimelineAction.PLAN_DURATION,
            performedBy: new Types.ObjectId(userId),
            performedByType: UserType.USER,
            metadata: {
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString(),
              plan: createLeadDto.planId,
            },
          },
          session,
        );
      }
      await session.commitTransaction();

      // Get the populated lead data after creation
      const createdLead = await this.getLeadById(lead.id);

      // Run lead assignment in background
      if (leadType === LeadType.WIP) {
        setImmediate(() => {
          this.assignLeadBasedOnPlanType(lead.id, createLeadDto.planId).catch(
            (error) => {
              this.logger.error(
                `Failed to assign lead ${lead.id}: ${error.message}`,
              );
            },
          );
        });
      }

      return await createdLead;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async assignLeadBasedOnPlanType(leadId: string, planId: string) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const plan = (await this.servicePlanService.getPlanById(planId))?.data;

    const planType: PlanType = plan.type as PlanType;

    const roleToAssign =
      planType === PlanType.COMPLEX
        ? RoleName.ADMIN
        : RoleName.SENIOR_CONSULTANT;

    // Find appropriate user with the required role
    const assignee =
      await this.orgUserService.findAvailableUserByRoleAndServiceId(
        roleToAssign,
        plan.service._id.toString(),
      );

    if (!assignee) {
      throw new NotFoundException(
        `No available ${roleToAssign} found to assign the lead`,
      );
    }

    // Update lead with new assignee
    lead.assignedTo = assignee._id as Types.ObjectId;
    if (!lead.startDate) {
      lead.startDate = new Date().toISOString();
    }
    await lead.save();

    // Create timeline entry for assignment
    await this.createTimelineEntry({
      lead: lead.id,
      leadType: lead.type,
      action: LeadTimelineAction.ASSIGNED_TO_CHANGED,
      performedBy: null,
      performedByType: UserType.SYSTEM,
      metadata: {
        previousAssignee: null,
        newAssignee: assignee._id,
        assignmentType: 'Automatic',
        planType: planType,
      },
    });
  }

  async getLeads(filters: LeadFilterDto) {
    const matchStage: any = {};
    const assigneeIds = filters.assigneeIds;

    // Handle teamId filter
    if (filters.teamId) {
      const teamMemberIds = await this.orgUserService.getAllReportingTeamIds(
        filters.teamId,
      );
      // Add the teamId itself to the member list
      teamMemberIds.push(new Types.ObjectId(filters.teamId));

      // If no team members found, return empty assigneeIds
      if (teamMemberIds.length === 0) {
        return getSuccessResponse(
          {
            leads: [],
            pagination: {
              total: 0,
              page: filters.page,
              limit: filters.limit,
              pages: 0,
            },
          },
          HttpResponseMessage.OK,
        );
      } else {
        // If assigneeIds already exists, merge with team member IDs
        if (filters.assigneeIds?.length) {
          filters.assigneeIds = [
            ...new Set([
              ...filters.assigneeIds,
              ...teamMemberIds.map((id) => id.toString()),
            ]),
          ];
        } else {
          // Set assigneeIds to the team member IDs
          filters.assigneeIds = teamMemberIds.map((id) => id.toString());
          // filters.assigneeIds = [
          //   ...new Set([
          //     ...filters.teamId,
          //     ...teamMemberIds.map((id) => id.toString()),
          //   ]),
          // ];
        }
      }
    }

    if (filters.leadType) {
      matchStage.type = filters.leadType;
    }

    if (filters.priority) {
      matchStage.priority = filters.priority;
    }

    // Enhanced search across multiple fields
    if (filters.search) {
      matchStage.$or = [
        { leadNo: { $regex: filters.search, $options: 'i' } },
        { 'plan.name': { $regex: filters.search, $options: 'i' } },
      ];
    }

    // Status filter with special case for converted NEW_LEAD
    if (filters.status) {
      if (
        filters.status === NewLeadStatus.CONVERTED &&
        filters.leadType === LeadType.NEW
      ) {
        matchStage.type = LeadType.WIP;
        matchStage.converted = true;
      } else {
        matchStage.status = filters.status;
      }
    }

    // Assignees filter
    if (assigneeIds?.length) {
      // const uniqueAssigneeIds = [
      //   ...new Set(assigneeIds),
      //   ...(filters.assigneeIds ? filters.assigneeIds : null),
      // ];
      matchStage.assignedTo = {
        $in: assigneeIds.map((id) => new Types.ObjectId(id)),
      };
    } else if (filters?.assigneeIds?.length) {
      matchStage.assignedTo = {
        $in: filters.assigneeIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Date range filter
    if (filters.startDate || filters.endDate) {
      matchStage.$and = [];
      if (filters.startDate) {
        matchStage.$and.push({
          startDate: { $gte: new Date(filters.startDate) },
        });
      }
      if (filters.endDate) {
        matchStage.$and.push({ endDate: { $lte: new Date(filters.endDate) } });
      }
    }

    // TAT filter based on leadType
    if (filters.tatValue !== undefined && filters.tatOperator) {
      const tatCondition = { [`$${filters.tatOperator}`]: filters.tatValue };

      if (filters.leadType === LeadType.NEW) {
        matchStage.type = LeadType.WIP;
        matchStage.convertedTat = tatCondition;
      } else if (filters.leadType === LeadType.WIP) {
        matchStage.closeTat = tatCondition;
      }
    }

    const pipeline: PipelineStage[] = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'plans',
          localField: 'plan',
          foreignField: '_id',
          pipeline: [
            {
              $lookup: {
                from: 'services',
                localField: 'service',
                foreignField: '_id',
                pipeline: [{ $project: { name: 1, countries: 1 } }],
                as: 'service',
              },
            },
            {
              $unwind: '$service',
            },
            {
              $project: {
                _id: 1,
                name: 1,
                description: 1,
                requiredDocuments: 1,
                service: {
                  _id: '$service._id',
                  name: '$service.name',
                  countries: '$service.countries',
                },
              },
            },
          ],
          as: 'plan',
        },
      },
      { $unwind: { path: '$plan', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'organizationusers',
          localField: 'assignedTo',
          foreignField: '_id',
          as: 'assignedToData',
          pipeline: [
            {
              $project: {
                name: 1,
                email: 1,
                countries: 1,
                state: 1, // Include state in the projection
              },
            },
          ],
        },
      },
      {
        $unwind: { path: '$assignedToData', preserveNullAndEmptyArrays: true },
      },
      // Add payment lookup
      {
        $lookup: {
          from: 'payments',
          localField: 'payment',
          foreignField: '_id',
          as: 'paymentData',
        },
      },
      {
        $unwind: { path: '$paymentData', preserveNullAndEmptyArrays: true },
      },
      // Add state filter here after the lookup
      ...(filters.state
        ? [
            {
              $match: {
                'assignedToData.state': {
                  $regex: filters.state,
                  $options: 'i',
                },
              },
            },
          ]
        : []),
      // // Add country filter after lookups on user data
      // ...(filters.countryIds?.length
      //   ? [
      //       {
      //         $match: {
      //           $or: [
      //             {
      //               'assignedToData.countries': {
      //                 $in: filters.countryIds.map(
      //                   (id) => new Types.ObjectId(id),
      //                 ),
      //               },
      //             },
      //           ],
      //         },
      //       },
      //     ]
      //   : []),
      // Add country filter after service lookup
      ...(filters.countryIds?.length
        ? [
            {
              $match: {
                'plan.service.countries': {
                  $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
                },
              },
            },
          ]
        : []),
      {
        $lookup: {
          from: 'leadtimelines',
          localField: 'timeline',
          foreignField: '_id',
          as: 'timeline',
          pipeline: [
            {
              $lookup: {
                from: 'organizationusers',
                localField: 'performedBy',
                foreignField: '_id',
                as: 'performedBy',
                pipeline: [{ $project: { name: 1, email: 1 } }],
              },
            },
            {
              $unwind: {
                path: '$performedBy',
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $sort: { createdAt: -1 }, // Sort timeline entries by createdAt in descending order
            },
            {
              $limit: 1, // Limit to the latest timeline entry
            },
          ],
        },
      },
    ];

    // Service filter
    if (filters.serviceIds?.length) {
      pipeline.push({
        $match: {
          'plan.service._id': {
            $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    const facetStage: any = {
      $facet: {
        leads: [
          {
            $sort: {
              updatedAt: filters.latest ? -1 : 1,
            },
          },
          { $skip: (filters.page - 1) * filters.limit },
          { $limit: filters.limit },
          {
            $lookup: {
              from: 'organizationusers',
              localField: 'assignedTo',
              foreignField: '_id',
              as: 'assignedTo',
              pipeline: [{ $project: { name: 1, email: 1 } }],
            },
          },
          {
            $lookup: {
              from: 'users',
              localField: 'createdBy',
              foreignField: '_id',
              as: 'createdBy',
              pipeline: [{ $project: { fullName: 1, email: 1 } }],
            },
          },
          {
            $addFields: {
              assignedTo: { $arrayElemAt: ['$assignedTo', 0] },
              createdBy: { $arrayElemAt: ['$createdBy', 0] },
              'plan.service': {
                _id: '$plan.service._id',
                name: '$plan.service.name',
              },
              payment: '$paymentData',
            },
          },
          {
            $project: {
              assignedToData: 0,
              paymentData: 0,
            },
          },
        ],
        totalCount: [{ $count: 'count' }],
      },
    };
    // console.log('pipeline :>> ', JSON.stringify(pipeline));

    pipeline.push(facetStage);

    const [result] = await this.leadModel.aggregate(pipeline);

    return getSuccessResponse(
      {
        leads: result.leads,
        pagination: {
          total: result.totalCount[0]?.count || 0,
          page: filters.page,
          limit: filters.limit,
          pages: Math.ceil((result.totalCount[0]?.count || 0) / filters.limit),
        },
      },
      HttpResponseMessage.OK,
    );
  }

  async getLeadById(id: string) {
    const lead: any = await this.leadModel
      .findById(id)
      .populate('assignedTo', 'name email phone hourlyRate percentageShare')
      .populate('createdBy', 'fullName email phone')
      .populate({
        path: 'documents',
        model: 'LeadDocument',
        populate: [
          {
            path: 'attachments',
            model: 'Attachment',
            select: 'fileName fileUrl mimeType size',
          },
          {
            path: 'verifiedBy',
            model: 'OrganizationUser',
            select: 'name email phone',
          },
        ],
      })
      .populate({
        path: 'plan',
        model: 'Plan',
        select: 'name description requiredDocuments',
        populate: {
          path: 'service',
          select: 'name description countries',
          populate: {
            path: 'countries',
            model: 'Country',
          },
        },
      })
      .populate({
        path: 'payment',
        model: 'Payment',
      })
      .lean();

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const leadWithDocumentCounts = {
      ...lead,
      documentProgress: {
        required: lead.plan?.requiredDocuments?.length || 0,
        uploaded: lead.documents?.length || 0,
        percentage: lead.plan?.requiredDocuments?.length
          ? Math.round(
              ((lead.documents?.length || 0) * 100) /
                lead.plan.requiredDocuments.length,
            )
          : 0,
      },
    };
    return getSuccessResponse(leadWithDocumentCounts, HttpResponseMessage.OK);
  }
  async uploadDocuments(leadId: string, uploadDocsDto: UploadLeadDocsDto) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }
    for (const doc of uploadDocsDto.documents) {
      if (
        doc.inputType === DocumentInputType.TEXT &&
        doc.attachmentIds?.length
      ) {
        throw new BadRequestException('Text documents cannot have attachments');
      }
      if (doc.inputType === DocumentInputType.FILE && doc.textValue) {
        throw new BadRequestException('File documents cannot have text values');
      }
    }

    // Create or update lead documents in a single batch
    const newDocuments = await Promise.all(
      uploadDocsDto.documents.map((doc) => {
        return this.leadDocumentModel.findOneAndUpdate(
          {
            leadId: leadId,
            name: doc.name,
          },
          {
            $set: {
              name: doc.name,
              status: DocumentStatus.PENDING,
              inputType: doc.inputType,
              ...(doc.inputType === DocumentInputType.FILE && {
                attachments: doc.attachmentIds?.map(
                  (id) => new Types.ObjectId(id),
                ),
              }),
              ...(doc.inputType === DocumentInputType.TEXT && {
                textValue: doc.textValue,
              }),
              ...(doc.inputType === DocumentInputType.RELEVANT && {
                attachments: doc.attachmentIds?.map(
                  (id) => new Types.ObjectId(id),
                ),
              }),
              isVerified: false,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
      }),
    );

    // Get existing documents that don't match the uploaded document names
    const existingDocs = await this.leadDocumentModel.find({
      leadId: leadId,
      name: {
        $nin: uploadDocsDto.documents.map((d) => d.name),
      },
    });

    // Combine existing and new document IDs
    const allDocumentIds = [
      ...existingDocs.map((doc) => doc._id),
      ...newDocuments.map((doc) => doc._id),
    ];

    // Update lead with combined document IDs
    const savedLead = await this.leadModel
      .findByIdAndUpdate(
        leadId,
        { $set: { documents: allDocumentIds } },
        { new: true },
      )
      .populate('documents');

    await this.createTimelineEntry({
      lead: lead.id,
      leadType: lead.type,
      action: LeadTimelineAction.DOCUMENT_UPLOADED,
      performedBy: lead.createdBy,
      performedByType: UserType.USER,
      metadata: {
        documentCount: newDocuments.length,
        names: uploadDocsDto.documents.map((d) => d.name),
      },
    });

    return getSuccessResponse(savedLead, HttpResponseMessage.OK);
  }

  async deleteDocument(documentId: string) {
    const document = await this.leadDocumentModel.findById(documentId);
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    await this.leadDocumentModel.findByIdAndDelete({
      _id: documentId,
    });

    // Remove the deleted document ID from the lead's documents array
    await this.leadModel.findByIdAndUpdate(document.leadId, {
      $pull: { documents: new Types.ObjectId(documentId) },
    });

    return getSuccessResponse(
      { message: 'Document deleted successfully' },
      HttpResponseMessage.OK,
    );
  }

  async verifyDocument(
    documentId: string,
    verifyDocumentDto: VerifyDocumentDto,
    userId: string,
  ) {
    const document = await this.leadDocumentModel.findById(documentId);
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    const lead: any = await this.leadModel
      .findById(document.leadId)
      .populate({ path: 'plan', model: 'Plan' });
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const updatedDocument = await this.leadDocumentModel.findByIdAndUpdate(
      documentId,
      {
        isVerified: verifyDocumentDto.isVerified,
        verifiedBy: new Types.ObjectId(userId),
        status: verifyDocumentDto.status,
        remarks: verifyDocumentDto.remarks,
      },
      { new: true },
    );

    await this.createTimelineEntry({
      lead: lead.id,
      leadType: lead.type,
      action: verifyDocumentDto.isVerified
        ? LeadTimelineAction.DOCUMENT_VERIFIED
        : LeadTimelineAction.DOCUMENT_REJECTED,
      performedBy: new Types.ObjectId(userId),
      performedByType: UserType.USER,
      metadata: {
        name: document.name,
        remarks: verifyDocumentDto.remarks,
      },
    });

    // Send rejection email if document is rejected
    if (!verifyDocumentDto.isVerified) {
      const user = await this.userService.findById(lead.createdBy.toString());
      if (user) {
        this.mailService.sendDocumentRejectionEmail(
          user.data.user.email,
          user.data.user.fullName,
          {
            serviceName: CONSTANTS[lead.plan?.name] || 'Service',
            documentName: document.name,
            reason: verifyDocumentDto.remarks,
            uploadLink: `${this.configService.get('APP_URL')}/dashboard/services/service-details/${lead.id.toString()}`,
          },
        );
      }
    }

    return updatedDocument;
  }

  async updateLeadStatus(leadId: string, updateStatusDto: UpdateLeadStatusDto) {
    const lead: any = await this.leadModel
      .findById(leadId)
      .populate('assignedTo', 'name email')
      .exec();

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    // Type guard to ensure status matches lead type
    if (
      lead.type === LeadType.WIP &&
      !(updateStatusDto.status in WipLeadStatus)
    ) {
      throw new BadRequestException('Invalid status for WIP lead');
    }
    if (
      lead.type === LeadType.NEW &&
      !(updateStatusDto.status in NewLeadStatus)
    ) {
      throw new BadRequestException('Invalid status for NEW lead');
    }

    // Handle WIP lead closure
    if (
      lead.type === LeadType.WIP &&
      updateStatusDto.status === WipLeadStatus.CLOSED
    ) {
      lead.endDate = new Date().toISOString();
      if (lead.converted) {
        lead.convertedTat = calculateTat(lead.convertedAt, lead.endDate);
      }
      lead.closeTat = calculateTat(lead.createdAt.toISOString(), lead.endDate);
    }

    const previousStatus = lead.status;
    lead.status = updateStatusDto.status as any; // Type assertion after validation

    if (
      lead.type === LeadType.NEW &&
      updateStatusDto.status === NewLeadStatus.CONVERTED
    ) {
      lead.type = LeadType.WIP;
      lead.status = WipLeadStatus.FIRST_REVIEW;
      lead.converted = true;
      lead.convertedAt = new Date().toISOString();
      lead.convertedTat = calculateTat(
        lead.createdAt.toISOString(),
        lead.convertedAt,
      );
    }
    // Send email notification
    if (lead.assignedTo?.email) {
      try {
        this.mailService.sendLeadStatusUpdateEmail(
          lead.assignedTo.email,
          lead.assignedTo.name,
          lead.leadNo,
          formatPlanName(updateStatusDto.status),
          this.configService.get<string>('appAdminUrl'),
        );
      } catch (error) {
        console.error('Failed to send lead status update email:', error);
      }
    }

    const timelineEntry = await this.createTimelineEntry({
      lead: lead.id,
      leadType: lead.type,
      action: LeadTimelineAction.STATUS_UPDATED,
      performedBy: lead.assignedTo,
      performedByType: UserType.ORGANIZATION_USER,
      metadata: {
        previousStatus,
        newStatus: updateStatusDto.status,
        comment: updateStatusDto.comment,
      },
    });
    lead.timeline.push(timelineEntry._id);
    await lead.save();

    return this.getLeadById(leadId);
  }

  async updateLeadPriority(
    leadId: string,
    updatePriorityDto: UpdateLeadPriorityDto,
  ) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    lead.priority = updatePriorityDto.priority;
    await lead.save();

    return this.getLeadById(leadId);
  }

  async getLeadTimeline(leadId: string) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }
    const timeline = await this.timelineModel
      .find({ lead: leadId })
      // .populate('performedBy', 'name email')
      .sort({ createdAt: 1 });
    return getSuccessResponse(timeline, HttpResponseMessage.OK);
  }

  async reassignLead(leadId: string, reassignDto: ReassignLeadDto) {
    const session = await this.leadModel.startSession();
    session.startTransaction();

    try {
      const lead: any = await this.leadModel
        .findById(leadId)
        .populate('assignedTo', 'name email')
        .populate('createdBy', 'fullName')
        .populate('plan', 'name')
        .session(session)
        .exec();

      if (!lead) {
        throw new NotFoundException('Lead not found');
      }

      const previousAssignee = lead.assignedTo;
      if (lead.type === LeadType.WIP) {
        lead.status = WipLeadStatus.ON_GOING;
      }
      lead.assignedTo = new Types.ObjectId(reassignDto.newAssigneeId);
      await lead.save({ session });

      // Get new assignee details
      const newAssignee = await this.orgUserService.getUserById(
        reassignDto.newAssigneeId,
      );

      if (reassignDto.percentageShare) {
        await this.paymentService.createPaymentAssignment(
          null,
          {
            assigneeId: reassignDto.newAssigneeId,
            percentageShare: reassignDto.percentageShare,
            leadId: leadId,
            amount: null,
          },
          session,
        );
      }

      // Send email notification
      if (newAssignee?.data?.email) {
        try {
          this.mailService.sendLeadReassignmentEmail(
            newAssignee?.data?.email,
            newAssignee?.data?.name,
            lead.leadNo,
            CONSTANTS[lead.plan?.name] || 'Service',
            lead.createdBy?.fullName || 'User',
            formatPlanName(lead.status),
            this.configService.get<string>('appAdminUrl'),
          );
        } catch (error) {
          console.error('Failed to send lead reassignment email:', error);
        }
      }

      await this.createTimelineEntry(
        {
          lead: lead.id,
          leadType: lead.type,
          action: LeadTimelineAction.ASSIGNED_TO_CHANGED,
          performedBy: previousAssignee,
          performedByType: UserType.ORGANIZATION_USER,
          metadata: {
            previousAssignee,
            newAssignee: reassignDto.newAssigneeId,
            comment: reassignDto.comment,
          },
        },
        session,
      );

      await session.commitTransaction();
      session.endSession();

      return this.getLeadById(leadId);
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  async addChatMessage(
    leadId: string,
    userId: string,
    createChatDto: CreateLeadChatDto,
  ) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const chatMessage = new this.leadChatModel({
      leadId: new Types.ObjectId(leadId),
      leadType: lead.type,
      senderId: new Types.ObjectId(userId),
      senderType: createChatDto.senderType,
      message: createChatDto.message,
      attachments:
        createChatDto.attachmentIds?.map((id) => new Types.ObjectId(id)) || [],
    });

    const savedChatMessage = await chatMessage.save();

    await this.leadModel.findByIdAndUpdate(leadId, {
      $push: {
        messages: savedChatMessage._id,
      },
    });

    const populatedChatMessage = savedChatMessage;

    return getSuccessResponse(
      populatedChatMessage,
      HttpResponseMessage.CREATED,
    );
  }

  async getLeadChats(leadId: string) {
    const chats = await this.leadChatModel
      .find({ leadId: new Types.ObjectId(leadId) })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name email fullName')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .lean();

    return getSuccessResponse(chats, HttpResponseMessage.OK);
  }
  async getLeadChatsv1(leadId: string) {
    const chats = await this.leadChatModel
      .find({ leadId: new Types.ObjectId(leadId) })
      .sort({ createdAt: -1 })
      .limit(1)
      .populate('senderId', 'name email fullName')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .lean();

    return getSuccessResponse(chats, HttpResponseMessage.OK);
  }

  async createTimelineEntry(
    data: {
      lead: Types.ObjectId | string;
      leadType: LeadType;
      action: LeadTimelineAction;
      performedBy: Types.ObjectId | string;
      performedByType: UserType;
      userVisible?: boolean;
      metadata?: Record<string, any>;
    },
    session?: ClientSession,
  ) {
    const timeline = new this.timelineModel(data);
    return session ? timeline.save({ session }) : timeline.save();
  }

  async getMyLeads(userId: string, getMyLeadDto: GetMyLeadDto) {
    const query =
      getMyLeadDto.userType === UserType.ORGANIZATION_USER
        ? { assignedTo: new Types.ObjectId(userId) }
        : { createdBy: new Types.ObjectId(userId) };

    const skip = (getMyLeadDto.page - 1) * getMyLeadDto.limit;

    const [leads, total] = await Promise.all([
      this.leadModel
        .find(query)
        .populate('assignedTo', 'name email')
        .populate({
          path: 'plan',
          select: 'name description requiredDocuments',
          populate: {
            path: 'service',
            select: 'name description countries',
            populate: {
              path: 'countries',
              model: 'Country',
              select: 'name',
            },
          },
        })
        .populate('createdBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(getMyLeadDto.limit)
        .lean(),
      this.leadModel.countDocuments(query),
    ]);

    const leadsWithDocumentCounts = leads.map((lead: any) => ({
      ...lead,
      documentProgress: {
        required: lead.plan?.requiredDocuments?.length || 0,
        uploaded: lead.documents?.length || 0,
        percentage: lead.plan?.requiredDocuments?.length
          ? Math.round(
              ((lead.documents?.length || 0) * 100) /
                lead.plan?.requiredDocuments.length,
            )
          : 0,
      },
    }));

    return getSuccessResponse(
      {
        leads: leadsWithDocumentCounts,
        pagination: {
          total,
          page: getMyLeadDto.page,
          limit: getMyLeadDto.limit,
          pages: Math.ceil(total / getMyLeadDto.limit),
        },
      },
      HttpResponseMessage.OK,
    );
  }

  async getMyAllLeads(userId: string, userType: UserType) {
    const query =
      userType === UserType.ORGANIZATION_USER
        ? { assignedTo: new Types.ObjectId(userId) }
        : { createdBy: new Types.ObjectId(userId) };

    const [leads] = await Promise.all([
      this.leadModel
        .find(query)
        .populate('assignedTo', 'name email')
        .populate({
          path: 'plan',
          select: 'name description',
          populate: {
            path: 'service',
            select: 'name description',
          },
        })
        .populate('createdBy', 'fullName email')
        .sort({ createdAt: -1 })
        .lean(),
      this.leadModel.countDocuments(query),
    ]);

    return getSuccessResponse(
      leads,

      HttpResponseMessage.OK,
    );
  }

  async getLeadAnalytics(filters: LeadAnalyticsDto) {
    const matchStage: any = {};
    const assigneeIds = filters.assigneeIds || [];

    if (filters.leadType === LeadType.NEW) {
      matchStage.$or = [
        { type: LeadType.NEW },
        { type: LeadType.WIP, converted: true },
      ];
    } else {
      matchStage.type = filters.leadType;
    }

    // Handle teamId filter
    if (filters.teamId) {
      const teamMemberIds = await this.orgUserService.getAllReportingTeamIds(
        filters.teamId,
      );
      teamMemberIds.push(new Types.ObjectId(filters.teamId));

      // If no team members found, return empty assigneeIds
      if (teamMemberIds.length === 0) {
        return getSuccessResponse(
          {
            analytics: [],
            total: [],
            summary: {
              totalLeads: 0,
              leadType: filters.leadType,
            },
          },
          HttpResponseMessage.OK,
        );
      } else {
        teamMemberIds.push(new Types.ObjectId(filters.teamId));
        // If assigneeIds already exists, merge with team member IDs
        if (filters.assigneeIds?.length) {
          filters.assigneeIds = [
            ...new Set([
              ...filters.assigneeIds,
              ...teamMemberIds.map((id) => id.toString()),
            ]),
          ];
        } else {
          filters.assigneeIds = teamMemberIds.map((id) => id.toString());
        }
      }
    }

    // Assignees filter
    if (assigneeIds?.length) {
      matchStage.assignedTo = {
        $in: assigneeIds.map((id) => new Types.ObjectId(id)),
      };
    } else if (filters?.assigneeIds?.length) {
      matchStage.assignedTo = {
        $in: filters.assigneeIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Define all possible statuses based on lead type
    const allStatuses =
      filters.leadType === LeadType.WIP
        ? Object.values(WipLeadStatus)
        : Object.values(NewLeadStatus);

    // Create base pipeline with just match stage
    const basePipeline: any[] = [{ $match: matchStage }];

    // Add service and country lookup
    basePipeline.push(
      {
        $lookup: {
          from: 'plans',
          localField: 'plan',
          foreignField: '_id',
          as: 'planData',
        },
      },
      { $unwind: '$planData' },
      {
        $lookup: {
          from: 'services',
          localField: 'planData.service',
          foreignField: '_id',
          as: 'serviceData',
        },
      },
      { $unwind: '$serviceData' },
    );

    // Add service filter
    if (filters.serviceIds?.length) {
      basePipeline.push({
        $match: {
          'serviceData._id': {
            $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    // Add country filter
    if (filters.countryIds?.length) {
      basePipeline.push({
        $match: {
          'serviceData.countries': {
            $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    // Get overall status counts across all services
    const overallStatusCounts = await this.leadModel.aggregate([
      ...basePipeline,
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get count of converted NEW_LEADs (which are now WIP_LEADs with converted=true)
    if (filters?.leadType === LeadType.NEW) {
      const convertedCountQuery: any = {
        type: LeadType.WIP,
        converted: true,
      };
      if (filters?.assigneeIds?.length) {
        convertedCountQuery.assignedTo = {
          $in: filters.assigneeIds.map((id) => new Types.ObjectId(id)),
        };
      }

      if (filters?.serviceIds?.length) {
        convertedCountQuery['plan.service'] = {
          $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
        };
      }

      if (filters?.countryIds?.length) {
        convertedCountQuery['plan.service.countries'] = {
          $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
        };
      }

      const convertedCount =
        await this.leadModel.countDocuments(convertedCountQuery);

      overallStatusCounts.push({
        _id: NewLeadStatus.CONVERTED,
        count: convertedCount,
      });
    }

    // Map all possible statuses with their counts
    const totalStatuses = allStatuses.map((status) => ({
      status,
      count: overallStatusCounts.find((s) => s._id === status)?.count || 0,
    }));

    const leadAnalytics = await this.leadModel.aggregate([
      ...basePipeline,
      {
        $lookup: {
          from: 'plans',
          localField: 'plan',
          foreignField: '_id',
          as: 'planData',
        },
      },
      { $unwind: '$planData' },
      {
        $lookup: {
          from: 'services',
          localField: 'planData.service',
          foreignField: '_id',
          as: 'serviceData',
        },
      },
      { $unwind: '$serviceData' },
      {
        $group: {
          _id: {
            serviceId: '$serviceData._id',
            serviceName: '$serviceData.name',
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: {
            serviceId: '$_id.serviceId',
            serviceName: '$_id.serviceName',
          },
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count',
            },
          },
          totalCount: { $sum: '$count' },
        },
      },
      {
        $project: {
          _id: 1,
          serviceName: '$_id.serviceName',
          totalCount: 1,
          statuses: {
            $map: {
              input: allStatuses,
              as: 'status',
              in: {
                status: '$$status',
                count: {
                  $ifNull: [
                    {
                      $let: {
                        vars: {
                          matchedStatus: {
                            $first: {
                              $filter: {
                                input: '$statuses',
                                cond: { $eq: ['$$this.status', '$$status'] },
                              },
                            },
                          },
                        },
                        in: '$$matchedStatus.count',
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      },
    ]);

    const totalStats = await this.leadModel.aggregate([
      ...basePipeline,
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
        },
      },
    ]);

    return getSuccessResponse(
      {
        analytics: leadAnalytics,
        total: totalStatuses,
        summary: {
          totalLeads: totalStats[0]?.count || 0,
          leadType: filters.leadType,
        },
      },
      HttpResponseMessage.OK,
    );
  }

  async updateTimelineEntryByPaymentIdAndStatus(
    paymentId: string,
    paymentStatus: PaymentStatus,
    updateData: {
      action?: LeadTimelineAction;
      performedBy?: Types.ObjectId | string;
      performedByType?: UserType;
      userVisible?: boolean;
      metadata?: IPaymentTimelineMetadata;
    },
    session?: ClientSession,
  ) {
    // Find the timeline entry with matching paymentId
    const timelineEntry = await this.timelineModel.findOne({
      'metadata.paymentId': new Types.ObjectId(paymentId),
      'metadata.paymentStatus': paymentStatus,
    });

    if (!timelineEntry) {
      throw new NotFoundException('Timeline entry not found for this payment');
    }

    // Prepare update payload
    const updatePayload: any = {
      'metadata.paymentStatus': paymentStatus,
      'metadata.isPaymentDone': true,
    };

    if (updateData.action) {
      updatePayload.action = updateData.action;
    }
    if (updateData.performedBy) {
      updatePayload.performedBy = updateData.performedBy;
    }
    if (updateData.performedByType) {
      updatePayload.performedByType = updateData.performedByType;
    }
    if (updateData.userVisible !== undefined) {
      updatePayload.userVisible = updateData.userVisible;
    }
    if (updateData.metadata) {
      // Update individual metadata fields using dot notation
      for (const [key, value] of Object.entries(updateData.metadata)) {
        updatePayload[`metadata.${key}`] = value;
      }
    }

    const options = session ? { session } : {};

    return this.timelineModel.findOneAndUpdate(
      {
        'metadata.paymentId': new Types.ObjectId(paymentId),
        'metadata.paymentStatus': paymentStatus,
      },
      { $set: updatePayload },
      { new: true, ...options },
    );
  }

  async getLeadPaymentSummary(
    leadId?: string,
    partnerId?: string,
    leadType?: LeadType,
    leadStatus?: WipLeadStatus | NewLeadStatus,
    startDate?: Date,
    endDate?: Date,
  ) {
    try {
      let timelineEntries = [];
      let payments = [];
      let leadIds: string[] = [];

      // Fetch timeline entries based on leadId or partnerId
      if (leadId) {
        // Case 1: Specific lead
        timelineEntries = await this.timelineModel.find({
          lead: leadId,
          action: LeadTimelineAction.ASSIGNED_TO_CHANGED,
        });
        leadIds = [leadId];
      } else if (partnerId) {
        // Case 2: All leads for a specific partner
        timelineEntries = await this.timelineModel.find({
          'metadata.newAssignee': partnerId,
          action: LeadTimelineAction.ASSIGNED_TO_CHANGED,
        });
        leadIds = [
          ...new Set(timelineEntries.map((entry) => entry.lead.toString())),
        ];
      } else {
        // Case 3: No specific lead or partner
        throw new BadRequestException(
          'Either leadId or partnerId must be provided',
        );
      }

      // Fetch all payments for the relevant leads
      const newPayments =
        await this.paymentService.getPaymentsByLeadStatusAndType({
          leadIds,
          paymentStatus: PaymentStatus.COMPLETED,
          leadType,
          leadStatus,
          startDate,
          endDate,
        });
      payments = newPayments.payments;
      leadIds = newPayments.leadIds;

      // Group payments by lead
      const paymentsByLead = payments.reduce((acc, payment) => {
        const leadId = payment.lead.toString();
        if (!acc[leadId]) {
          acc[leadId] = [];
        }
        acc[leadId].push(payment);
        return acc;
      }, {});

      // Fetch partner details if partnerId is provided
      let partnerDetails = null;
      if (partnerId) {
        const partner = await this.orgUserService.getUserById(partnerId);
        if (!partner || partner.data.role.name !== RoleName.PARTNERS) {
          throw new NotFoundException('Partner not found');
        }
        partnerDetails = {
          id: partner.data._id,
          name: partner.data.name,
          email: partner.data.email,
          phone: partner.data.phone,
          profileImage: partner.data.profileImage,
          hourlyRate: partner.data.hourlyRate,
          percentageShare: partner.data.percentageShare,
        };
      }

      // Calculate total payment and partner shares for each lead
      const leadSummaries = await Promise.all(
        leadIds.map(async (leadId) => {
          const lead = await this.getLeadById(leadId);
          const leadPayments = paymentsByLead[leadId] || [];
          const totalFinalPayment = Number(
            leadPayments
              .reduce((sum, payment) => sum + payment.finalPrice, 0)
              .toFixed(2),
          );
          const totalPayment = Number(
            leadPayments
              .reduce(
                (sum, payment) =>
                  sum + (payment.finalPrice - payment.totalTaxAmount),
                0,
              )
              .toFixed(2),
          );

          // Calculate partner share for this lead
          const latestAssignment = partnerId
            ? await this.paymentService.getLatestAssignmentForPartner(
                leadId,
                partnerId,
              )
            : null;

          // Original partner rates
          const originalHourlyRate = partnerDetails?.hourlyRate;
          const originalPercentageShare = partnerDetails?.percentageShare || 0;

          // Effective rates (latest assignment or original)
          const effectiveHourlyRate =
            latestAssignment?.hourlyRate || originalHourlyRate;
          const effectivePercentageShare =
            latestAssignment?.percentageShare || originalPercentageShare;

          const partnerShare = {
            partnerId: partnerDetails?._id,
            partnerName: partnerDetails?.name,
            totalShare:
              Math.ceil(totalPayment * effectivePercentageShare) / 100,
            hourlyRate: effectiveHourlyRate,
            percentageShare: effectivePercentageShare,
            originalHourlyRate,
            originalPercentageShare,
          };

          return {
            leadId,
            leadNo: lead.data.leadNo,
            leadDetails: {
              plan: lead.data.plan,
              status: lead.data.status,
              createdBy: lead.data.createdBy,
              createdAt: lead.data.createdAt,
              updatedAt: lead.data.updatedAt,
            },
            totalPayment,
            totalFinalPayment,
            partnerShare,
            payments: leadPayments.map((payment) => ({
              paymentId: payment._id,
              amount: payment.amount,
              assignment: payment.assignment,
            })),
          };
        }),
      );

      return getSuccessResponse(
        {
          leadSummaries,
          partnerDetails,
        },
        HttpResponseMessage.OK,
      );
    } catch (error) {
      this.logger.error(`Error in getLeadPaymentSummary: ${error.message}`);
      throw new BadRequestException(
        error.message || 'Failed to get payment summary',
      );
    }
  }

  async getAnalytics(filters: AnalyticsDto) {
    const mainPeriodData = await this.getPeriodData(
      filters.startDate,
      filters.endDate,
      filters,
    );

    let comparisonPeriodData = null;
    if (filters.startDate1 && filters.endDate1) {
      comparisonPeriodData = await this.getPeriodData(
        filters.startDate1,
        filters.endDate1,
        filters,
      );
    }

    // Update the result structure to include both periods
    const result = {
      mainPeriod: {
        dateRange: {
          startDate: new Date(filters.startDate),
          endDate: new Date(filters.endDate),
        },
        ...mainPeriodData,
      },
      comparisonPeriod: comparisonPeriodData
        ? {
            dateRange: {
              startDate: new Date(filters.startDate1),
              endDate: new Date(filters.endDate1),
            },
            ...comparisonPeriodData,
          }
        : null,
      timeAggregation: filters.timeAggregation,
    };

    return getSuccessResponse(result, HttpResponseMessage.OK);
  }
  private async getPeriodData(
    startDate: string,
    endDate: string,
    filters: AnalyticsDto,
  ) {
    const matchStage: any = {};
    const start = new Date(startDate);
    const end = new Date(endDate);
    const dateRange = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };

    const dateFormat = {
      [TimeAggregation.DAILY]: '%Y-%m-%d',
      [TimeAggregation.WEEKLY]: '%Y-W%V',
      [TimeAggregation.MONTHLY]: '%Y-%m',
      [TimeAggregation.YEARLY]: '%Y',
    };

    if (filters.serviceIds?.length) {
      matchStage['plan.service._id'] = {
        $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
      };
    }

    if (filters.countryIds?.length) {
      matchStage['plan.service.countries._id'] = {
        $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
      };
    }

    const result: any = {};

    if (!filters.type || filters.type === AnalyticsType.WIP) {
      const wipLeads = await this.leadModel.aggregate([
        {
          $match: {
            type: LeadType.WIP,
            $or: [
              { createdAt: dateRange },
              {
                status: WipLeadStatus.CLOSED,
                updatedAt: dateRange,
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'plans',
            localField: 'plan',
            foreignField: '_id',
            as: 'plan',
          },
        },
        {
          $unwind: '$plan',
        },
        {
          $lookup: {
            from: 'services',
            localField: 'plan.service',
            foreignField: '_id',
            pipeline: [
              {
                $lookup: {
                  from: 'countries',
                  localField: 'countries',
                  foreignField: '_id',
                  as: 'countries',
                },
              },
            ],
            as: 'plan.service',
          },
        },
        {
          $unwind: '$plan.service',
        },
        {
          $match: matchStage,
        },
        {
          $project: {
            isCreatedInRange: {
              $and: [
                { $gte: ['$createdAt', new Date(startDate)] },
                { $lte: ['$createdAt', new Date(endDate)] },
              ],
            },
            isClosedInRange: {
              $and: [
                { $eq: ['$status', WipLeadStatus.CLOSED] },
                { $gte: ['$updatedAt', new Date(startDate)] },
                { $lte: ['$updatedAt', new Date(endDate)] },
              ],
            },
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $facet: {
            created: [
              { $match: { isCreatedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'created',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$createdAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            closed: [
              { $match: { isClosedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'closed',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$updatedAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
        { $project: { all: { $concatArrays: ['$created', '$closed'] } } },
        { $unwind: '$all' },
        { $replaceRoot: { newRoot: '$all' } },
        { $sort: { '_id.date': 1 } },
      ]);

      result.WIP_LEAD = this.formatAnalyticsResult(
        wipLeads,
        new Date(startDate),
        new Date(endDate),
        filters.timeAggregation,
      );
    }

    if (!filters.type || filters.type === AnalyticsType.NEW) {
      const newLeads = await this.leadModel.aggregate([
        {
          $match: {
            $or: [
              { type: LeadType.NEW, createdAt: dateRange },
              {
                type: LeadType.WIP,
                converted: true,
                convertedAt: dateRange,
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'plans',
            localField: 'plan',
            foreignField: '_id',
            as: 'plan',
          },
        },
        {
          $unwind: '$plan',
        },
        {
          $lookup: {
            from: 'services',
            localField: 'plan.service',
            foreignField: '_id',
            pipeline: [
              {
                $lookup: {
                  from: 'countries',
                  localField: 'countries',
                  foreignField: '_id',
                  as: 'countries',
                },
              },
            ],
            as: 'plan.service',
          },
        },
        {
          $unwind: '$plan.service',
        },
        {
          $match: matchStage,
        },
        {
          $project: {
            isCreatedInRange: {
              $and: [
                { $eq: ['$type', LeadType.NEW] },
                { $gte: ['$createdAt', new Date(startDate)] },
                { $lte: ['$createdAt', new Date(endDate)] },
              ],
            },
            isConvertedInRange: {
              $and: [
                { $eq: ['$converted', true] },
                { $gte: ['$convertedAt', new Date(startDate)] },
                { $lte: ['$convertedAt', new Date(endDate)] },
              ],
            },
            createdAt: 1,
            convertedAt: 1,
          },
        },
        {
          $facet: {
            created: [
              { $match: { isCreatedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'created',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$createdAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            closed: [
              { $match: { isConvertedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'closed',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$convertedAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
        { $project: { all: { $concatArrays: ['$created', '$closed'] } } },
        { $unwind: '$all' },
        { $replaceRoot: { newRoot: '$all' } },
        { $sort: { '_id.date': 1 } },
      ]);

      result.NEW_LEAD = this.formatAnalyticsResult(
        newLeads,
        new Date(startDate),
        new Date(endDate),
        filters.timeAggregation,
      );
    }

    if (!filters.type || filters.type === AnalyticsType.SUPPORT) {
      const tickets = await this.ticketModel.aggregate([
        {
          $match: {
            $or: [
              { createdAt: dateRange },
              { status: TicketStatus.CLOSED, updatedAt: dateRange },
            ],
          },
        },
        {
          $lookup: {
            from: 'plans',
            localField: 'plan',
            foreignField: '_id',
            as: 'plan',
          },
        },
        {
          $unwind: '$plan',
        },
        {
          $lookup: {
            from: 'services',
            localField: 'plan.service',
            foreignField: '_id',
            pipeline: [
              {
                $lookup: {
                  from: 'countries',
                  localField: 'countries',
                  foreignField: '_id',
                  as: 'countries',
                },
              },
            ],
            as: 'plan.service',
          },
        },
        {
          $unwind: '$plan.service',
        },
        {
          $match: matchStage,
        },
        {
          $project: {
            isCreatedInRange: {
              $and: [
                { $gte: ['$createdAt', new Date(startDate)] },
                { $lte: ['$createdAt', new Date(endDate)] },
              ],
            },
            isClosedInRange: {
              $and: [
                { $eq: ['$status', TicketStatus.CLOSED] },
                { $gte: ['$updatedAt', new Date(startDate)] },
                { $lte: ['$updatedAt', new Date(endDate)] },
              ],
            },
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $facet: {
            created: [
              { $match: { isCreatedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'created',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$createdAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            closed: [
              { $match: { isClosedInRange: true } },
              {
                $group: {
                  _id: {
                    type: 'closed',
                    date: {
                      $dateToString: {
                        format: dateFormat[filters.timeAggregation],
                        date: '$updatedAt',
                      },
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
        { $project: { all: { $concatArrays: ['$created', '$closed'] } } },
        { $unwind: '$all' },
        { $replaceRoot: { newRoot: '$all' } },
        { $sort: { '_id.date': 1 } },
      ]);

      result.SUPPORT = this.formatAnalyticsResult(
        tickets,
        new Date(startDate),
        new Date(endDate),
        filters.timeAggregation,
      );
    }

    return result;
  }

  private generateAllPeriods(
    start: Date,
    end: Date,
    aggregation: TimeAggregation,
  ): string[] {
    const periods: string[] = [];
    const current = new Date(start);
    const startHours = current.getUTCHours();
    const startMinutes = current.getUTCMinutes();

    while (current <= end) {
      const periodDate = new Date(current);
      periodDate.setUTCHours(startHours, startMinutes, 0, 0);

      switch (aggregation) {
        case TimeAggregation.DAILY:
          periods.push(periodDate.toISOString());
          current.setDate(current.getDate() + 1);
          break;
        case TimeAggregation.WEEKLY:
          periods.push(periodDate.toISOString());
          current.setDate(current.getDate() + 7);
          break;
        case TimeAggregation.MONTHLY:
          periods.push(periodDate.toISOString());
          current.setMonth(current.getMonth() + 1);
          break;
        case TimeAggregation.YEARLY:
          periods.push(periodDate.toISOString());
          current.setFullYear(current.getFullYear() + 1);
          break;
      }
    }
    return periods;
  }

  private formatAnalyticsResult(
    data: any[],
    start: Date,
    end: Date,
    timeAggregation: TimeAggregation,
  ) {
    if (timeAggregation === TimeAggregation.WEEKLY) {
      const combinedData = data.reduce((acc, item) => {
        const weekId = item._id.date;
        if (!acc[weekId]) {
          acc[weekId] = {
            created: 0,
            closed: 0,
          };
        }
        if (item._id.type === 'created') {
          acc[weekId].created = item.count;
        } else if (item._id.type === 'closed') {
          acc[weekId].closed = item.count;
        }
        return acc;
      }, {});

      const timeSeries = Object.entries(combinedData).map(
        ([weekId, counts]: any) => ({
          _id: weekId,
          created: counts.created,
          closed: counts.closed,
        }),
      );

      const summary = timeSeries.reduce(
        (acc, item) => ({
          created: acc.created + item.created,
          closed: acc.closed + item.closed,
        }),
        { created: 0, closed: 0 },
      );

      return {
        timeSeries,
        summary,
      };
    }

    const allPeriods = this.generateAllPeriods(start, end, timeAggregation);
    let totalCreated = 0;
    let totalClosed = 0;

    const filledTimeSeries = allPeriods.map((period) => {
      let periodStart: Date;
      let periodEnd: Date;
      let periodId: string;

      switch (timeAggregation) {
        case TimeAggregation.DAILY:
          periodStart = new Date(period);
          periodEnd = new Date(periodStart);
          periodEnd.setDate(periodEnd.getDate() + 1);
          periodId = periodStart.toISOString();
          break;

        case TimeAggregation.MONTHLY:
          const [yearStr, monthStr] = period.split('-');
          periodStart = new Date(parseInt(yearStr), parseInt(monthStr) - 1, 1);
          periodEnd = new Date(periodStart);
          periodEnd.setMonth(periodEnd.getMonth() + 1);
          periodId = `${periodStart.getFullYear()}-${String(periodStart.getMonth() + 1).padStart(2, '0')}`;
          break;

        case TimeAggregation.YEARLY:
          periodStart = new Date(parseInt(period), 0, 1);
          periodEnd = new Date(periodStart);
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
          periodId = periodStart.getFullYear().toString();
          break;
      }
      const dateEntries = data.filter((item) => {
        const itemDate = new Date(item._id.date);
        return itemDate >= periodStart && itemDate < periodEnd;
      });

      if (dateEntries.length > 0) {
        const createdEntry = dateEntries.find(
          (item) => item._id.type === 'created',
        );
        const closedEntry = dateEntries.find(
          (item) => item._id.type === 'closed',
        );

        totalCreated += createdEntry?.count || 0;
        totalClosed += closedEntry?.count || 0;
      }

      return {
        _id: period,
        created:
          dateEntries.find((item) => item._id.type === 'created')?.count || 0,
        closed:
          dateEntries.find((item) => item._id.type === 'closed')?.count || 0,
      };
    });

    return {
      timeSeries: filledTimeSeries,
      summary: {
        created: totalCreated,
        closed: totalClosed,
      },
    };
  }

  private getStartOfWeek(date: Date): Date {
    const newDate = new Date(date);
    newDate.setUTCHours(0, 0, 0, 0);
    const day = newDate.getUTCDay();
    const diff = newDate.getUTCDate() - day + (day === 0 ? -6 : 1);
    newDate.setUTCDate(diff);
    return newDate;
  }

  private getDateFromWeek(year: number, week: number): Date {
    const date = new Date(year, 0, 1);
    date.setUTCDate(date.getUTCDate() + (week - 1) * 7);
    return date;
  }

  private getWeekYear(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const week =
      Math.floor(
        (d.getTime() - new Date(d.getFullYear(), 0, 4).getTime()) /
          86400000 /
          7,
      ) + 1;
    return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  async getTimelineEntryById(timelineEntryId: string) {
    return this.timelineModel.findById(timelineEntryId);
  }

  async updateTimelineEntry(
    timelineEntryId: string,
    updateData: {
      metadata?: Record<string, any>;
    },
    session?: ClientSession,
  ) {
    const options = session ? { session, new: true } : { new: true };

    return this.timelineModel.findByIdAndUpdate(
      timelineEntryId,
      { $set: updateData },
      options,
    );
  }

  async markAllLeadMessagesAsSeen(leadId: string,senderType?:string): Promise<void> {
   // Mark all messages in the lead as seen except those sent by the current user
  const leadObjectId = new Types.ObjectId(leadId);

  // Build the query conditionally
  const query: any = {
    leadId: leadObjectId,
    isSeen: false,
  };

  if (senderType) {
    // If senderType is provided, determine the opposite usertype
    const usertype = senderType === "OrganizationUser" ? "User" : "OrganizationUser";
    query.senderType = usertype;
  }

  await this.leadChatModel.updateMany(query, {
    $set: { isSeen: true },
  });

  }
  async getLeadMessages(leadId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const messages = await this.leadChatModel
      .find({ leadId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
    return messages;
  }
}
