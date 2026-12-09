import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateLeaseTemplateDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jurisdiction?: string;
}
