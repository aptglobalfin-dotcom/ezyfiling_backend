import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Designation extends Document {
  @Prop({ type: String, required: true, unique: true })
  name: string;

  @Prop({ required: true })
  grade: number;
}

export const DesignationSchema = SchemaFactory.createForClass(Designation);
