import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Document } from 'mongoose';

class Location {
  @Prop()
  latitude: string;

  @Prop()
  longitude: string;
}

@Schema({ timestamps: true })
export class OrgLoginLog extends Document {
  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser', required: true })
  userId: Types.ObjectId;

  @Prop()
  ipAddress: string;

  @Prop()
  userAgent: string;

  @Prop()
  deviceType: string;

  @Prop()
  browser: string;

  @Prop({ type: Location })
  location: Location;
}

export const OrgLoginLogSchema = SchemaFactory.createForClass(OrgLoginLog);
