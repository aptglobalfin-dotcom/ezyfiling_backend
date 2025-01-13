import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';
export type ExperienceDocument = HydratedDocument<Experience>;

@Schema()
export class Experience {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  type: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: false, trim: true }) // Make 'value' optional
  value?: string; // Optional field

  @Prop([{ type: Types.ObjectId, ref: Attachment.name }])
  attachments?: Types.ObjectId[];

  @Prop({
    type: [{ type: Types.ObjectId, ref: Attachment.name }],
    required: false,
  })
  Upload_Portfolio?: Types.ObjectId[];

  @Prop({ required: false, trim: true }) // Make 'Client_Portfolio' optional
  Client_Portfolio?: string; // Optional field
}

export const ExperienceSchema = SchemaFactory.createForClass(Experience);
