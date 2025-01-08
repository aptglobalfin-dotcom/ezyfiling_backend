import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

import { DesignationName } from '../enums/designation.enum';

@Schema({ timestamps: true })
export class Designation extends Document {
  @Prop({ type: String, enum: DesignationName, required: true, unique: true })
  name: DesignationName;

  @Prop({ required: true })
  grade: number;
}

export const DesignationSchema = SchemaFactory.createForClass(Designation);
