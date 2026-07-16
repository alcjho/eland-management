// src/album/dto/search-album.dto.ts
import { IsString, MinLength, IsOptional, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

export class SearchAlbumDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Search query must be at least 3 characters long.' })
  // Sanitization: Strip dangerous characters or strip HTML tags if needed
  @Transform(({ value }) => value?.trim().replace(/[%\_\?]/g, '')) // Escapes characters used in SQL wildcards
  query: string;

  @IsString()
  @IsOptional()
  resourceType?: LeaseLabel;
}