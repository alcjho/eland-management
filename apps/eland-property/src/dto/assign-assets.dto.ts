import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class AssignAssetsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  assetIds: string[];
}
