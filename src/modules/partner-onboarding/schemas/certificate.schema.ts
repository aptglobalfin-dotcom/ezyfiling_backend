import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CertificateDocument = HydratedDocument<Certificate>;

@Schema()
export class Certificate {
  @Prop({ required: true })
  ICAIMembershipNumber: string;

  @Prop({ required: true })
  ICSIMembershipNumber: string;

  @Prop()
  legalPracticeCertificationNumber?: string;
}
export const CertificateSchema = SchemaFactory.createForClass(Certificate);
