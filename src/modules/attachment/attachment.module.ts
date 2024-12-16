import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttachmentController } from './attachment.controller';
import { AttachmentService } from './attachment.service';
import { Attachment, AttachmentSchema } from './schemas/attachment.schema';
import { GcpStorageService } from '../../services/storage/gcp-storage.service';
import { GcpStorageConfig } from '../../config/gcp/storage.config';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Attachment.name, schema: AttachmentSchema },
    ]),
  ],
  controllers: [AttachmentController],
  providers: [AttachmentService, GcpStorageService, GcpStorageConfig],
  exports: [AttachmentService],
})
export class AttachmentModule {}
