import { Injectable } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import { ConfigService } from '@nestjs/config';
import { GcpStorageConfig } from '../../config/gcp/storage.config';

@Injectable()
export class GcpStorageService {
  private storage: Storage;
  private bucket: string;

  constructor(
    private configService: ConfigService,
    private gcpConfig: GcpStorageConfig,
  ) {
    this.storage = new Storage(this.gcpConfig.createStorageOptions());
    this.bucket = this.configService.get('gcpBucketName');
  }

  async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
    const bucket = this.storage.bucket(this.bucket);
    const blob = bucket.file(path);
    const blobStream = blob.createWriteStream({
      resumable: false,
      gzip: true,
    });

    return new Promise((resolve, reject) => {
      blobStream.on('error', (err) => reject(err));
      blobStream.on('finish', () => {
        resolve(`https://storage.googleapis.com/${this.bucket}/${path}`);
      });
      blobStream.end(file.buffer);
    });
  }
}
