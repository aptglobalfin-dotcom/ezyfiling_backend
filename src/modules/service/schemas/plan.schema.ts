import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PlanType, PlanName, PriceType } from '../enums';
import { DocumentType } from '../enums';

@Schema({ timestamps: true })
export class Plan extends Document {
  @Prop({ type: String, enum: PlanName, required: true })
  name: PlanName;

  @Prop({ type: String, enum: PlanType, required: true })
  type: PlanType;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ type: String, enum: PriceType, required: true })
  priceType: PriceType;

  @Prop({ type: [String], required: true })
  features: string[];

  @Prop({ required: true })
  icon: string;

  @Prop({ required: true })
  logic: string;

  @Prop({ type: [{ type: String, enum: DocumentType }], required: true })
  requiredDocuments: DocumentType[];

  @Prop({ type: Types.ObjectId, ref: 'Service', required: true })
  service: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'PlanGroup', required: true })
  planGroupId: Types.ObjectId;
}

export const PlanSchema = SchemaFactory.createForClass(Plan);
