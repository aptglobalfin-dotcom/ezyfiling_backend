import { IsNotEmpty,IsString,IsIn,ValidateIf} from "class-validator";

export class UpdateStatusDto {
    @IsNotEmpty()
    @IsString()
    @IsIn(['verified', 'rejected'])
    status: string; 

    @ValidateIf(o => o.status === 'rejected')
    @IsNotEmpty()
    @IsString()
    comments: string; 
}
