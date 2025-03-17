import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import {
  CountryName,
  CountryCode,
  CountryIdentifier,
} from '../../service/enums';

@Schema({ timestamps: true })
export class Country extends Document {
  @Prop({ type: String, enum: CountryName, required: true })
  name: CountryName;

  @Prop({ type: String, enum: CountryCode, required: true, unique: true })
  code: CountryCode;

  @Prop({ type: String, enum: CountryIdentifier, required: true, unique: true })
  identifier: CountryIdentifier;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Number, required: true })
  sequenceNo: number;

  @Prop({
    type: [
      {
        name: { type: String, required: true },
        percentage: { type: Number, required: true },
        isActive: { type: Boolean, default: true },
        isRequired: { type: Boolean, default: false },
        validationRegex: { type: String },
        metadata: { type: Object },
      },
    ],
    default: [],
  })
  taxConfig: {
    name: string;
    percentage: number;
    isActive: boolean;
    isRequired: boolean;
    validationRegex?: string;
    metadata?: Record<string, any>;
  }[];
}

export const CountrySchema = SchemaFactory.createForClass(Country);
