import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, ClientSession } from 'mongoose';
import { Lead } from './schemas/lead.schema';
import { LeadChat } from './schemas/lead-chat.schema';
import { LeadTimeline } from './schemas/lead-timeline.schema';
// import { OrganizationUser } from '../organization/schemas/organization-user.schema';
// import { AttachmentService } from '../attachment/attachment.service';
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
} from '../service/enums';
import { ServicePlanService } from '../service/service.service';
import { CreateLeadChatDto } from './dto/create-lead-chat.dto';
import { GetMyLeadDto } from './dto/get-my-lead';
import { UserService } from '../user/services/user.service';

@Injectable()
export class LeadService {
  private readonly logger: Logger = new Logger(LeadService.name);
  constructor(
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    @InjectModel(LeadChat.name) private leadChatModel: Model<LeadChat>,
    @InjectModel(LeadTimeline.name) private timelineModel: Model<LeadTimeline>,
    @InjectModel(LeadDocument.name)
    private leadDocumentModel: Model<LeadDocument>,
    private readonly orgUserService: OrganizationUserService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => ServicePlanService))
    private readonly servicePlanService: ServicePlanService,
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
    const plan = await this.servicePlanService.getPlanById(
      createLeadDto.planId,
    );
    // Determine lead type based on plan price type
    const leadType =
      plan.data.priceType === PriceType.FIXED ? LeadType.WIP : LeadType.NEW;

    const countries = plan?.data?.service?.countries;
    let countryCode = CountryCode.INDIA;
    if (countries.length > 0) {
      countryCode = countries[0].code;
    }
    const leadId = await this.generateLeadNo(
      countryCode,
      ServiceCode[plan?.data?.service?.name],
    );
    const session = await this.leadModel.startSession();
    session.startTransaction();

    try {
      const lead = new this.leadModel({
        type: leadType,
        plan: new Types.ObjectId(createLeadDto.planId),
        leadNo: leadId,
        createdBy: new Types.ObjectId(userId),
        status:
          leadType === LeadType.WIP
            ? WipLeadStatus.FIRST_REVIEW
            : NewLeadStatus.OPEN,
      });

      await lead.save({ session });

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

      return createdLead;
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
      );

    if (!assignee) {
      throw new NotFoundException(
        `No available ${roleToAssign} found to assign the lead`,
      );
    }

    // Update lead with new assignee
    lead.assignedTo = assignee._id as Types.ObjectId;
    lead.startDate = new Date().toISOString();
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

  // async getLeads(filters: LeadFilterDto) {
  //   const matchStage: any = {
  //     type: filters.leadType,
  //   };

  //   if (filters.search) {
  //     matchStage.leadNo = { $regex: filters.search, $options: 'i' };
  //   }
  //   if (filters.status) matchStage.status = filters.status;
  //   if (filters.assignedTo)
  //     matchStage.assignedTo = new Types.ObjectId(filters.assignedTo);
  //   if (filters.startDate || filters.endDate) {
  //     matchStage.createdAt = {};
  //     if (filters.startDate)
  //       matchStage.createdAt.$gte = new Date(filters.startDate);
  //     if (filters.endDate)
  //       matchStage.createdAt.$lte = new Date(filters.endDate);
  //   }

  //   const pipeline = [
  //     { $match: matchStage },
  //     {
  //       $lookup: {
  //         from: 'plans',
  //         localField: 'plan',
  //         foreignField: '_id',
  //         pipeline: [
  //           {
  //             $lookup: {
  //               from: 'services',
  //               localField: 'service',
  //               foreignField: '_id',
  //               pipeline: [{ $project: { name: 1 } }],
  //               as: 'service',
  //             },
  //           },
  //           {
  //             $unwind: '$service',
  //           },
  //           {
  //             $project: {
  //               _id: 1,
  //               name: 1,
  //               description: 1,
  //               requiredDocuments: 1,
  //               service: { _id: '$service._id', name: '$service.name' },
  //             },
  //           },
  //         ],
  //         as: 'plan',
  //       },
  //     },
  //     { $unwind: '$plan' },
  //   ];

  //   if (filters.serviceIds?.length) {
  //     pipeline.push({
  //       $match: {
  //         'plan.service._id': {
  //           $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
  //         },
  //       },
  //     });
  //   }

  //   const facetStage: any = {
  //     $facet: {
  //       leads: [
  //         { $sort: filters.latest ? { createdAt: -1 } : { _id: 1 } },
  //         { $skip: (filters.page - 1) * filters.limit },
  //         { $limit: filters.limit },
  //         {
  //           $lookup: {
  //             from: 'organizationusers',
  //             localField: 'assignedTo',
  //             foreignField: '_id',
  //             as: 'assignedTo',
  //             pipeline: [{ $project: { name: 1, email: 1 } }],
  //           },
  //         },
  //         {
  //           $lookup: {
  //             from: 'users',
  //             localField: 'createdBy',
  //             foreignField: '_id',
  //             as: 'createdBy',
  //             pipeline: [{ $project: { fullName: 1, email: 1 } }],
  //           },
  //         },
  //         {
  //           $addFields: {
  //             assignedTo: { $arrayElemAt: ['$assignedTo', 0] },
  //             createdBy: { $arrayElemAt: ['$createdBy', 0] },
  //             'plan.service': {
  //               _id: '$plan.service._id',
  //               name: '$plan.service.name',
  //             },
  //           },
  //         },
  //       ],
  //       totalCount: [{ $count: 'count' }],
  //     },
  //   };

  //   pipeline.push(facetStage);

  //   const [result] = await this.leadModel.aggregate(pipeline);

  //   return getSuccessResponse(
  //     {
  //       leads: result.leads,
  //       pagination: {
  //         total: result.totalCount[0]?.count || 0,
  //         page: filters.page,
  //         limit: filters.limit,
  //         pages: Math.ceil((result.totalCount[0]?.count || 0) / filters.limit),
  //       },
  //     },
  //     HttpResponseMessage.OK,
  //   );
  // }

  async getLeads(filters: LeadFilterDto) {
    const matchStage: any = {
      type: filters.leadType,
    };

    // Enhanced search across multiple fields
    if (filters.search) {
      matchStage.$or = [
        { leadNo: { $regex: filters.search, $options: 'i' } },
        { 'plan.name': { $regex: filters.search, $options: 'i' } }
      ];
    }

    // Status filter
    if (filters.status) {
      matchStage.status = filters.status;
    }

    // Assignee filter
    if (filters.assignedTo) {
      matchStage.assignedTo = new Types.ObjectId(filters.assignedTo);
    }

    // Date range filter
    if (filters.startDate || filters.endDate) {
      matchStage.createdAt = {};
      if (filters.startDate) {
        matchStage.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        matchStage.createdAt.$lte = new Date(filters.endDate);
      }
    }

    const pipeline = [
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
                pipeline: [{ $project: { name: 1 } }],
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
                service: { _id: '$service._id', name: '$service.name' },
              },
            },
          ],
          as: 'plan',
        },
      },
      { $unwind: '$plan' },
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
              createdAt: filters.latest ? -1 : 1  // Explicit sort direction
            }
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
            },
          },
        ],
        totalCount: [{ $count: 'count' }],
      },
    };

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
    const lead = await this.leadModel
      .findById(id)
      .populate('assignedTo', 'name email phone hourlyRate percentageShare')
      .populate('createdBy', 'fullName email phone')
      .populate({
        path: 'documents',
        model: 'LeadDocument',
        populate: [
          {
            path: 'attachmentId',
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
        select: 'name description requiredDocuments',
        populate: {
          path: 'service',
          select: 'name description',
        },
      });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return getSuccessResponse(lead, HttpResponseMessage.OK);
  }

  async uploadDocuments(leadId: string, uploadDocsDto: UploadLeadDocsDto) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    // Create or update lead documents in a single batch
    const newDocuments = await Promise.all(
      uploadDocsDto.documents.map((doc) =>
        this.leadDocumentModel.findOneAndUpdate(
          {
            leadId: leadId,
            documentType: doc.documentType,
          },
          {
            $set: {
              status: DocumentStatus.PENDING,
              attachmentId: new Types.ObjectId(doc.attachmentId),
              isVerified: false,
            },
          },
          { upsert: true, new: true },
        ),
      ),
    );

    // Get existing documents that don't match the uploaded docTypes
    const existingDocs = await this.leadDocumentModel.find({
      leadId: leadId,
      documentType: {
        $nin: uploadDocsDto.documents.map((d) => d.documentType),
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
        documentTypes: uploadDocsDto.documents.map((d) => d.documentType),
      },
    });

    return getSuccessResponse(savedLead, HttpResponseMessage.OK);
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

    const lead = await this.leadModel.findById(document.leadId);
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
        documentType: document.documentType,
        documentName: document.documentName,
        remarks: verifyDocumentDto.remarks,
      },
    });

    return updatedDocument;
  }

  async updateLeadStatus(leadId: string, updateStatusDto: UpdateLeadStatusDto) {
    const lead = await this.leadModel.findById(leadId);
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
      lead.endDate = new Date().toUTCString();
    }

    const previousStatus = lead.status;
    lead.status = updateStatusDto.status as any; // Type assertion after validation
    await lead.save();

    await this.createTimelineEntry({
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
      .sort({ createdAt: -1 });
    return getSuccessResponse(timeline, HttpResponseMessage.OK);
  }

  async reassignLead(leadId: string, reassignDto: ReassignLeadDto) {
    const lead = await this.leadModel.findById(leadId);
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    const previousAssignee = lead.assignedTo;
    lead.assignedTo = new Types.ObjectId(reassignDto.newAssigneeId);
    // Set appropriate status based on lead type
    if (lead.type === LeadType.WIP) {
      lead.status = WipLeadStatus.ON_GOING;
    } else {
      lead.status = NewLeadStatus.CONNECTED;
    }

    await lead.save();

    await this.createTimelineEntry({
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
    });

    return this.getLeadById(leadId);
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
      .populate('senderId', 'name email')
      .populate({
        path: 'attachments',
        model: 'Attachment',
        select: 'fileName fileUrl mimeType size',
      })
      .lean();

    return getSuccessResponse(chats, HttpResponseMessage.OK);
  }
  private async createTimelineEntry(
    data: {
      lead: Types.ObjectId;
      leadType: LeadType;
      action: LeadTimelineAction;
      performedBy: Types.ObjectId;
      performedByType: UserType;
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
            select: 'name description',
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
        required: lead.plan.requiredDocuments?.length || 0,
        uploaded: lead.documents?.length || 0,
        percentage: lead.plan.requiredDocuments?.length
          ? Math.round(
              ((lead.documents?.length || 0) * 100) /
                lead.plan.requiredDocuments.length,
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

  // async getLeadAnalytics() {

  
  //   // Aggregate by lead type, then by service and status within each type
  //   const leadAnalytics = await this.leadModel.aggregate([
  //     {
  //       $lookup: {
  //         from: 'plans',
  //         localField: 'plan',
  //         foreignField: '_id',
  //         as: 'planData',
  //       },
  //     },
  //     { $unwind: '$planData' },
  //     {
  //       $lookup: {
  //         from: 'services',
  //         localField: 'planData.service',
  //         foreignField: '_id',
  //         as: 'serviceData',
  //       },
  //     },
  //     { $unwind: '$serviceData' },
  //     {
  //       $group: {
  //         _id: {
  //           leadType: '$type',
  //           serviceId: '$serviceData._id',
  //           serviceName: '$serviceData.name',
  //           status: '$status',
  //         },
  //         count: { $sum: 1 },
  //       },
  //     },
  //     {
  //       $group: {
  //         _id: {
  //           leadType: '$_id.leadType',
  //           serviceId: '$_id.serviceId',
  //           serviceName: '$_id.serviceName',
  //         },
  //         statuses: {
  //           $push: {
  //             status: '$_id.status',
  //             count: '$count',
  //           },
  //         },
  //         totalCount: { $sum: '$count' },
  //       },
  //     },
  //     {
  //       $group: {
  //         _id: '$_id.leadType',
  //         services: {
  //           $push: {
  //             serviceId: '$_id.serviceId',
  //             serviceName: '$_id.serviceName',
  //             statuses: '$statuses',
  //             totalCount: '$totalCount',
  //           },
  //         },
  //         totalCount: { $sum: '$totalCount' },
  //       },
  //     },
  //   ]);

  //   const totalStats = await this.leadModel.aggregate([
  //     {
  //       $group: {
  //         _id: '$type',
  //         count: { $sum: 1 },
  //       },
  //     },
  //   ]);

  //   return getSuccessResponse(
  //     {
  //       analytics: leadAnalytics,
  //       summary: {
  //         totalLeads: await this.leadModel.countDocuments(),
  //         leadTypeStats: {
  //           wipLeads:
  //             totalStats.find((stat) => stat._id === LeadType.WIP)?.count || 0,
  //           newLeads:
  //             totalStats.find((stat) => stat._id === LeadType.NEW)?.count || 0,
  //         },
  //       },
  //     },
  //     HttpResponseMessage.OK,
  //   );
  // }
  async getLeadAnalytics(leadType: LeadType) {
    const matchStage = leadType ? { type: leadType } : {};
    
    const leadAnalytics = await this.leadModel.aggregate([
        { $match: matchStage },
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
        }
    ]);

    const totalStats = await this.leadModel.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: null,
                count: { $sum: 1 },
            },
        }
    ]);

    return getSuccessResponse(
        {
            analytics: leadAnalytics,
            summary: {
                totalLeads: totalStats[0]?.count || 0,
                leadType: leadType
            },
        },
        HttpResponseMessage.OK,
    );
}

}
