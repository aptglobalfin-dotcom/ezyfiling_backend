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
}

export const CountrySchema = SchemaFactory.createForClass(Country);
