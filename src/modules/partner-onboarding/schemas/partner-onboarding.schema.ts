import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Certificate } from './certificate.schema';
import { Experience } from './experience.schema';
import { Legal } from './legal.schema';
import { GST } from './gst.schema';
import { PaymentDetails, PaymentDetailsSchema } from './payment-details.schema';
import { Attachment } from '../../attachment/schemas/attachment.schema';

export type PartnerOnboardingDocument = HydratedDocument<PartnerOnboarding>;

@Schema({ timestamps: true })
export class PartnerOnboarding {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop()
  businessName?: string;

  @Prop({ type: Types.ObjectId, ref: Attachment.name })
  panCardAttachmentId: Types.ObjectId[];;
  
  @Prop({ type: Types.ObjectId, ref: Attachment.name })
  aadharCardAttachmentId: Types.ObjectId[];;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ type: [String], required: true })
  countryIds: string[];

  @Prop({ type: String })
  state?: string;

  @Prop({ type: String })
  pincode?: string;

  @Prop({ type: [String], required: true })
  serviceIds: string[];

  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: true, trim: true })
  phoneNumber: string;

  @Prop({ required: true })
  services: string[];

  @Prop({ required: true })
  country: string;

  @Prop({ type: PaymentDetailsSchema, required: true })
  paymentDetails: PaymentDetails;

  // @Prop({ type: [Certificate], required: true })
  // certificate: Types.Array<Certificate>;

  // @Prop({ type: [Experience], required: true })
  // experience: Types.Array<Experience>;

  // @Prop({ type: [Legal], required: true })
  // legal: Types.Array<Legal>;

  @Prop({ type: Certificate })
  certificate: Certificate;

  @Prop({ type: Experience })
  experience: Experience;

  @Prop({ type: Legal })
  legal: Legal;

  @Prop({ type: GST })
  gstDetails: GST;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'unverified' })
  status: string;

  @Prop({ default: 'empty' })
  comments: string;

  @Prop({ default: 'empty' })
  hourlyRate: number;

  @Prop({ default: 'empty' })
  percentageShare: number;
}

export const PartnerOnboardingSchema =
  SchemaFactory.createForClass(PartnerOnboarding);
