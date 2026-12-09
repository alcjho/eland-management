import { IsArray, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class SaveLeaseTemplateDraftDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  schemaVersion?: number;

  @IsString()
  @MaxLength(120)
  name: string;

  @IsString()
  @MaxLength(120)
  jurisdiction: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  baseVersion?: number | null;

  @IsArray()
  sections: unknown[];
}
