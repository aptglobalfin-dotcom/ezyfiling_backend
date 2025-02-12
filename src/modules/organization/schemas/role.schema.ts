import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { RoleName } from '../enums/role-name.enum';

@Schema({ timestamps: true })
export class Role extends Document {
  @Prop({ type: String, enum: RoleName, required: true, unique: true })
  name: RoleName;

  @Prop({ type: Number })
  rank: number;
}

export const RoleSchema = SchemaFactory.createForClass(Role);



