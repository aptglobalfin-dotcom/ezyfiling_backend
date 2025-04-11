import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

class Location {
  @Prop()
  latitude: string;

  @Prop()
  longitude: string;
}

@Schema({ timestamps: true })
export class LoginLog {
  @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  userId: string;

  @Prop({ required: true })
  ipAddress: string;

  @Prop()
  deviceType: string;

  @Prop()
  browser: string;

  @Prop({ type: Location })
  location: Location;

  @Prop()
  userAgent: string;
}

export const LoginLogSchema = SchemaFactory.createForClass(LoginLog);
