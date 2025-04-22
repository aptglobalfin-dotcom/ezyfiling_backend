import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFiles,
  Query,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AttachmentService } from './attachment.service';
import { Public } from '../../common/decorators/public.decorator';


@Controller({
  path: 'attachments',
  version: '1',
})
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  @Public()
  @Post('upload')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({
            fileType:
              /(application\/vnd.openxmlformats-officedocument.spreadsheetml.sheet|application\/vnd.ms-excel|image\/jpeg|image\/png|application\/pdf|application\/msword|application\/vnd.openxmlformats-officedocument.wordprocessingml.document|application\/vnd.ms-powerpoint|application\/vnd.openxmlformats-officedocument.presentationml.presentation)/i,
          }),
        ],
      }),
    )
    files: Express.Multer.File[],
    @Query('referenceType') referenceType?: string,
    @Query('referenceId') referenceId?: string,
  ) {
    const attachments = await this.attachmentService.uploadFiles(
      files,
      referenceType,
      referenceId,
    );
    return attachments.map((attachment) => ({
      id: attachment._id,
      fileName: attachment.fileName,
      fileUrl: attachment.fileUrl,
    }));
  }
}
