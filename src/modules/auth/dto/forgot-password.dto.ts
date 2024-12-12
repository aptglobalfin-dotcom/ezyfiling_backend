import { PartialType } from '@nestjs/mapped-types';
import { SendOtpDto } from './send-otp.dto';

export class ForgotPasswordDto extends PartialType(SendOtpDto) {}
