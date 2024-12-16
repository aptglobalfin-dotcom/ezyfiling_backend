import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GcpStorageConfig {
  constructor(private configService: ConfigService) {}

  createStorageOptions() {
    const buffer = Buffer.from(this.configService.get('gcpKeyFile'), 'base64');
    const jsonString = buffer.toString('utf-8');

    return {
      credentials: JSON.parse(jsonString),
      projectId: this.configService.get('gcpProjectId'),
      bucket: this.configService.get('gcpBucketName'),
    };
  }
}
