import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Permission } from '../enums/permissions.enum';
import { Country } from '../enums/countries.enums';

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

  @Prop({ type: [String], enum: Country, required: true })
  countries: Country[];

  @Prop()
  state: string;

  @Prop()
  location: string;

  @Prop({ type: [String], enum: Permission, required: true })
  permissions: Permission[];

  @Prop({ type: Types.ObjectId, ref: 'Role', required: true })
  roleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Designation', required: true })
  designationId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser' })
  reportingManagerId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'OrganizationUser' }] })
  reportingTeamIds: Types.ObjectId[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Number })
  hourlyRate: number;

  @Prop({ type: Number })
  percentageShare: number;
}

export const OrganizationUserSchema =
  SchemaFactory.createForClass(OrganizationUser);
