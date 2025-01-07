import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, ClientSession } from 'mongoose';
import { Lead } from './schemas/lead.schema';
import { LeadChat } from './schemas/lead-chat.schema';
import { LeadTimeline } from './schemas/lead-timeline.schema';
// import { OrganizationUser } from '../organization/schemas/organization-user.schema';
// import { AttachmentService } from '../attachment/attachment.service';
import { DocumentStatus, LeadStatus, LeadType, UserType } from './enums';
import { LeadTimelineAction } from './enums';
import { LeadFilterDto } from './dto/lead-filter.dto';
import { UploadLeadDocsDto } from './dto/upload-lead-docs.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { ReassignLeadDto } from './dto/reassign-lead.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { getSuccessResponse } from 'src/utils/response/success.response';
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { LeadDocument } from './schemas/document.schema';
import { VerifyDocumentDto } from './dto/verify-document.dto';

@Injectable()
export class LeadService {
  constructor(
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    @InjectModel(LeadChat.name) private leadChatModel: Model<LeadChat>,
    @InjectModel(LeadTimeline.name) private timelineModel: Model<LeadTimeline>,
    @InjectModel(LeadDocument.name)
    private leadDocumentModel: Model<LeadDocument>,
  ) {}

  private async generateLeadNo(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const count = await this.leadModel.countDocuments({
      createdAt: {
        $gte: new Date(date.getFullYear(), date.getMonth(), 1),
        $lt: new Date(date.getFullYear(), date.getMonth() + 1, 1),
      },
    });
    return `LEAD${year}${month}${(count + 1).toString().padStart(4, '0')}`;
  }

  async createLead(createLeadDto: CreateLeadDto, userId: string) {
    const session = await this.leadModel.startSession();
    session.startTransaction();

    try {
      const lead = new this.leadModel({
        type: LeadType.WIP,
        plan: new Types.ObjectId(createLeadDto.planId),
        leadNo: await this.generateLeadNo(),
        createdBy: new Types.ObjectId(userId),
        status: LeadStatus.IN_PROGRESS,
      });

      await lead.save({ session });

      // Create timeline entry
      await this.createTimelineEntry(
        {
          lead: lead.id,
          action: LeadTimelineAction.LEAD_CREATED,
          performedBy: new Types.ObjectId(userId),
          performedByType: UserType.USER,
          metadata: {
            plan: createLeadDto.planId,
          },
        },
        session,
      );

      await session.commitTransaction();

      return getSuccessResponse(
        this.getLeadById(lead.id),
        HttpResponseMessage.CREATED,
      );
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getLeads(filters: LeadFilterDto) {
    const query: any = {};

    if (filters.status) query.status = filters.status;
    if (filters.assignedTo)
      query.assignedTo = new Types.ObjectId(filters.assignedTo);
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) query.createdAt.$gte = new Date(filters.startDate);
      if (filters.endDate) query.createdAt.$lte = new Date(filters.endDate);
    }
    query.type = filters.leadType;

    const leads = await this.leadModel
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

      .sort({ createdAt: -1 });
    return getSuccessResponse(leads, HttpResponseMessage.OK);
  }

  async getLeadById(id: string) {
    const lead = await this.leadModel
      .findById(id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'fullName email')
      .populate({
        path: 'documents',
        model: 'LeadDocument',
        populate: {
          path: 'attachmentId',
          model: 'Attachment',
          select: 'fileName fileUrl mimeType size',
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

    // Create lead documents using LeadDocument schema
    const documents = await Promise.all(
      uploadDocsDto.documents.map(async (doc) => {
        const leadDocument = await this.leadDocumentModel.create({
          leadId: lead._id,
          documentType: doc.documentType,
          status: DocumentStatus.PENDING,
          attachmentId: new Types.ObjectId(doc.attachmentId),
          isVerified: false,
        });
        return leadDocument._id;
      }),
    );

    // Update lead with document references
    const savedLead = await this.leadModel.findByIdAndUpdate(
      leadId,
      { $push: { documents: { $each: documents } } },
      { new: true },
    );

    await this.createTimelineEntry({
      lead: lead.id,
      action: LeadTimelineAction.DOCUMENT_UPLOADED,
      performedBy: lead.createdBy,
      performedByType: UserType.USER,
      metadata: {
        documentCount: documents.length,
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

    const previousStatus = lead.status;
    lead.status = updateStatusDto.status;
    await lead.save();

    await this.createTimelineEntry({
      lead: lead.id,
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
    await lead.save();

    await this.createTimelineEntry({
      lead: lead.id,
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

  async getLeadChats(leadId: string) {
    return this.leadChatModel
      .find({ leadId: new Types.ObjectId(leadId) })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name email fullName')
      .populate({
        path: 'attachments',
        select: 'fileName fileUrl mimeType size',
      });
  }

  private async createTimelineEntry(
    data: {
      lead: Types.ObjectId;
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
}
