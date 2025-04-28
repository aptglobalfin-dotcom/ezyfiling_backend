import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  fullName?: string;

  @Prop({ default: null })
  dob?: Date;

  @Prop({ default: null })
  anniversary?: Date;

  @Prop({ default: null })
  address?: string;

  @Prop({ default: null })
  country?: string;

  @Prop({ default: null })
  state?: string;

  

  // @Prop()
  // firstName?: string;

  // @Prop()
  // lastName?: string;

  @Prop()
  phone?: string;

  @Prop({ default: null })
  password?: string;

  @Prop()
  googleId: string;

  @Prop()
  image?: string;

  @Prop()
  refreshToken?: string;

  @Prop({ default: false })
  isEmailVerified: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
