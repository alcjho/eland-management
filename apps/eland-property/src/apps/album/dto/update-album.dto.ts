import { PartialType } from '@nestjs/mapped-types';
import { CreateAlbumDto } from './create-album.dto';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { Album } from '../entities/album.entity';
import { AlbumCategory } from '../types/album-category.types';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

export class UpdateAlbumDto extends PartialType(CreateAlbumDto) {
    @IsString()
    userId?: string;

    @IsString()
    ownerId?: string;

    @IsString()
    resourceType?: LeaseLabel;

    @IsBoolean()
    @IsOptional()
    enabled?: boolean;

    @IsString()
    album_name?: string;

    @IsString()
    @IsOptional()
    album_description?: string;

    @IsString()
    album_category?: AlbumCategory;
}
