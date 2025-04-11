import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PlanType, PlanName, PriceType, ctaType } from '../enums';
import { DocumentInputType } from '../enums';

@Schema({ timestamps: true })
export class Plan extends Document {
  @Prop({ type: String, enum: PlanName, required: true })
  name: PlanName;

  @Prop({ type: String, enum: PlanType, required: true })
  type: PlanType;

  @Prop({ default: false })
  per_hour: boolean;

  @Prop()
  planDuration?: number;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ required: true })
  ctaType: ctaType;

  @Prop({ required: true })
  sacCode: string;

  @Prop({ required: true })
  descriptionOfCode: string;

  @Prop({ type: String, enum: PriceType, required: true })
  priceType: PriceType;

  @Prop({ type: [String], required: true })
  features: string[];

  @Prop({ required: true })
  icon: string;

  @Prop({ required: true })
  logic: string;

  @Prop({
    type: [
      {
        type: {
          inputType: { type: String, enum: DocumentInputType, required: true },
          name: { type: String, required: true },
          description: { type: String, required: false },
          docLink: { type: String, required: false }, // Only for RELEVANT type
        },
        required: true,
      },
    ],
    required: true,
  })
  requiredDocuments: {
    inputType: DocumentInputType;
    name: { type: string; required: true; unique: true };
    description?: string;
    docLink?: string;
  }[];

  @Prop({ type: Types.ObjectId, ref: 'Service', required: true })
  service: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'PlanGroup', required: true })
  planGroupId: Types.ObjectId;

  @Prop({ type: [String], required: false })
  notes: string[];

  @Prop({ type: [Object], required: false })
  questions: {
    key: string;
    label: string;
    format: string;
    required: boolean;
  }[];
  @Prop({ default: false })
  lumpsum: boolean;
}

export const PlanSchema = SchemaFactory.createForClass(Plan);
