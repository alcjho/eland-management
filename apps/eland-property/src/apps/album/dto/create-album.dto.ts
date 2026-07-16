import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { AlbumCategory } from "../types/album-category.types";
import { LeaseLabel } from "@eland-property/types/leaseLabel.type";

export class CreateAlbumDto {
    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsString()
    @IsNotEmpty()
    ownerId: string;

    @IsString()
    @IsNotEmpty()
    resourceType: LeaseLabel; // e.g., 'lodge' or 'property'

    @IsString()
    @IsNotEmpty()
    album_name: string;

    @IsString()
    @IsOptional()
    album_description: string;
}
