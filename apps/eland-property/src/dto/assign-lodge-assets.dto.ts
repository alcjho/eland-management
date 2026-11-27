import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class AssignLodgeAssetsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  assetIds: string[];
}
