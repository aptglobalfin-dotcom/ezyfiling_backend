import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PlanGroupType } from '../enums';

@Schema({ timestamps: true })
export class PlanGroup extends Document {
  @Prop({ type: String, enum: PlanGroupType, required: true })
  type: PlanGroupType;

  @Prop({ required: true })
  name: string;

  @Prop({ type: [String] })
  features: string[];

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ type: Boolean, optional: true })
  lumpsum?: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Service', required: true })
  serviceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'PlanGroup' })
  parentGroup: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'PlanGroup' }] })
  subGroups: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Question' }] })
  questions: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Plan' }] })
  plans: Types.ObjectId[];
}

export const PlanGroupSchema = SchemaFactory.createForClass(PlanGroup);
