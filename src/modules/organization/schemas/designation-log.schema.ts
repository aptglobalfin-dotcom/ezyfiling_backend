import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Document } from 'mongoose';

@Schema({ timestamps: true })
export class DesignationLog extends Document {
  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Designation', required: true })
  fromDesignation: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Designation', required: true })
  toDesignation: Types.ObjectId;

  @Prop({ required: true })
  effectiveDate: Date;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser', required: true })
  updatedBy: Types.ObjectId;
}

export const DesignationLogSchema =
  SchemaFactory.createForClass(DesignationLog);
