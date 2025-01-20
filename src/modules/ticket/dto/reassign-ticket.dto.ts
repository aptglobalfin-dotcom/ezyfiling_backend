import { IsMongoId, IsOptional, IsString } from "class-validator";

export class ReassignTicketDto {
    @IsMongoId()
    newAssigneeId: string;
  
    @IsString()
    @IsOptional()
    remarks?: string;
  }