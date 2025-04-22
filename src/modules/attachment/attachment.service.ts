import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Attachment } from './schemas/attachment.schema';
import { GcpStorageService } from '../../services/storage/gcp-storage.service';
import { AwsS3StorageService } from '../../services/storage/aws-s3-storage.service';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class AttachmentService {
  private readonly logger = new Logger(AttachmentService.name);

  constructor(
    @InjectModel(Attachment.name) private attachmentModel: Model<Attachment>,
    private gcpStorageService: GcpStorageService,
    private s3StorageService: AwsS3StorageService,
    private configService: ConfigService
  ) {}

  async uploadFiles(
    files: Express.Multer.File[],
    referenceType?: string,
    referenceId?: string,
  ) {
    const uploadPromises = files.map((file) =>
      this.uploadFile(file, referenceType, referenceId),
    );
    return await Promise.all(uploadPromises);
  }

  private async uploadFile(
    file: Express.Multer.File,
    referenceType?: string,
    referenceId?: string,
  ) {
    const fileName = `${Date.now()}-${file.originalname}`;
    const bucketPath = `uploads/${referenceType || 'temp'}/${fileName}`;

    try {
      if(this.configService.get("NODE_ENV")==="production"){
      const fileUrl = await this.s3StorageService.uploadFile(file, bucketPath);
      const attachment = new this.attachmentModel({
        fileName: file.originalname,
        fileUrl,
        mimeType: file.mimetype,
        size: file.size,
        bucketPath,
      });
      if (referenceType === 'ticket' && referenceId) {
        attachment.ticketId = new Types.ObjectId(referenceId);
      } else if (referenceType === 'chat' && referenceId) {
        attachment.chatMessageId = new Types.ObjectId(referenceId);
      }
      await attachment.save();
      return attachment;
      }
      else{
        const fileUrl = await this.gcpStorageService.uploadFile(file, bucketPath);
        const attachment = new this.attachmentModel({
          fileName: file.originalname,
          fileUrl,
          mimeType: file.mimetype,
          size: file.size,
          bucketPath,
        });
        if (referenceType === 'ticket' && referenceId) {
          attachment.ticketId = new Types.ObjectId(referenceId);
        } else if (referenceType === 'chat' && referenceId) {
          attachment.chatMessageId = new Types.ObjectId(referenceId);
        }
        await attachment.save();
        return attachment;
      }

      } catch (error) {
      this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to upload file');
    }
    
  }

  async getAttachments(ids: string[]) {
    return this.attachmentModel.find({
      _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
    });
  }

  async validateAttachments(attachmentIds: string[]) {
    const attachments = await this.getAttachments(attachmentIds);
    if (attachments.length !== attachmentIds.length) {
      throw new BadRequestException('Invalid attachment IDs provided');
    }
    return attachments;
  }

  async getAttachmentsWithReferences(ids: string[]) {
    return this.attachmentModel
      .find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } })
      .populate('ticketId', 'title status')
      .populate('chatMessageId', 'message');
  }

  async getTicketAttachments(ticketId: string) {
    return this.attachmentModel
      .find({ ticketId: new Types.ObjectId(ticketId) })
      .sort({ createdAt: -1 });
  }

  async getChatMessageAttachments(chatMessageId: string) {
    return this.attachmentModel
      .find({ chatMessageId: new Types.ObjectId(chatMessageId) })
      .sort({ createdAt: -1 });
  }

  async updateAttachmentReferences(
    attachmentIds: string[],
    references: {
      ticketId?: Types.ObjectId;
      chatMessageId?: Types.ObjectId;
    },
  ) {
    return this.attachmentModel.updateMany(
      { _id: { $in: attachmentIds.map((id) => new Types.ObjectId(id)) } },
      { $set: references },
    );
  }

  async linkAttachmentsToTicket(
    attachmentIds: string[],
    ticketId: Types.ObjectId,
  ) {
    return this.updateAttachmentReferences(attachmentIds, { ticketId });
  }

  async linkAttachmentsToChat(
    attachmentIds: string[],
    chatMessageId: Types.ObjectId,
  ) {
    return this.updateAttachmentReferences(attachmentIds, { chatMessageId });
  }
}