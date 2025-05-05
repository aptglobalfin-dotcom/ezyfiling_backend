import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Permission } from '../enums/permissions.enum';

@Schema({ timestamps: true })
export class OrganizationUser extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  phone: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Country' }], required: true })
  countries: Types.ObjectId[];

  @Prop()
  state: string;

  @Prop()
  location: string;

  @Prop({ type: [String], enum: Permission, required: true })
  permissions: Permission[];

  @Prop({ type: Types.ObjectId, ref: 'Role', required: true })
  role: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Designation', required: true })
  designation: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser' })
  reportingManager: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'OrganizationUser' }] })
  reportingTeam: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Service' }] })
  service: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'Attachment' })
  profileImage: Types.ObjectId;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: Number })
  hourlyRate: number;

  @Prop({ type: Number })
  percentageShare: number;

  @Prop({ type: String })
  refreshToken: string;

  @Prop({ unique: true })
  employee_id: string;
}

export const OrganizationUserSchema =
  SchemaFactory.createForClass(OrganizationUser);

OrganizationUserSchema.virtual('children', {
  ref: 'OrganizationUser',
  localField: '_id',
  foreignField: 'reportingManager',
});

OrganizationUserSchema.set('toObject', { virtuals: true });
OrganizationUserSchema.set('toJSON', { virtuals: true });
