import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttachmentController } from './attachment.controller';
import { AttachmentService } from './attachment.service';
import { Attachment, AttachmentSchema } from './schemas/attachment.schema';
import { AwsS3StorageService } from '../../services/storage/aws-s3-storage.service';
import { AwsS3Config } from '../../config/aws/s3.config';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Attachment.name, schema: AttachmentSchema },
    ]),
  ],
  controllers: [AttachmentController],
  providers: [AttachmentService, AwsS3StorageService, AwsS3Config],
  exports: [AttachmentService],
})
export class AttachmentModule {}
