import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';
export type ExperienceDocument = HydratedDocument<Experience>;

@Schema()
export class Experience {
  @Prop({ required: true })
  qualification: string;

  @Prop({ required: true })
  yearOfExperience: string;

  @Prop()
  previousProjectsOrClients?: string;
}
export const ExperienceSchema = SchemaFactory.createForClass(Experience);
