import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { QuestionType, QuestionId } from '../enums';

@Schema({ timestamps: true })
export class Question extends Document {
  @Prop({ type: String, enum: QuestionId, required: true })
  questionId: QuestionId;

  @Prop({ required: true })
  text: string;

  @Prop({ type: String, enum: QuestionType, required: true })
  type: QuestionType;

  @Prop({ type: [String] })
  options: string[];

  @Prop({ type: Types.ObjectId, ref: 'PlanGroup', required: true })
  planGroupId: Types.ObjectId;

  @Prop({ type: String })
  groupId?: string;

  @Prop({ type: Boolean, default: false })
  hasSubGroup: boolean;

  @Prop({ type: Object })
  subGroup?: {
    type: QuestionType;
    options: string[];
  };

  @Prop({ type: Boolean, default: false })
  showOnParentValue?: boolean;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
