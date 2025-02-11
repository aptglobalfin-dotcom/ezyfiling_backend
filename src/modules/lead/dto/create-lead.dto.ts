import {
  IsMongoId,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';

export class QuestionAnswerDto {
  @IsString()
  key: string;

  @IsString()
  value: string;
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
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerDto)
  questionAnswers?: QuestionAnswerDto[];
}
