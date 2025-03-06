import {
  IsMongoId,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsString,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class QuestionAnswerDto {
  @IsString()
  key: string;

  @IsString()
  value: string;
}

export class TaxDetailsDto {
  @IsString()
  @IsNotEmpty()
  taxNumber: string;

  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsOptional()
  @IsString()
  companyAddress?: string;

  @IsOptional()
  @IsObject()
  additionalDetails?: Record<string, any>;
}

export class CreateLeadDto {
  @IsMongoId()
  @IsNotEmpty()
  planId: string;

  @IsOptional()
  @IsString()
  payment_id?: string;

  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsOptional()
  @IsString()
  couponId?: Types.ObjectId;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => TaxDetailsDto)
  taxDetails?: TaxDetailsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerDto)
  questionAnswers?: QuestionAnswerDto[];
}
