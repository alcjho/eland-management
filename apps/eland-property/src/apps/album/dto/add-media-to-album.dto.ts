import { IsNotEmpty, IsString } from "class-validator";

export class AddMediaToAlbumDto {
    @IsString()
    @IsNotEmpty()
    resourceId: string

    @IsString()
    @IsNotEmpty()
    originalName: string;

    @IsString()
    @IsNotEmpty()
    mimeType: string;

    @IsString()
    @IsNotEmpty()
    storageKey: string;

    @IsString()
    @IsNotEmpty()
    resourceAlbumId: string;

    @IsString()
    @IsNotEmpty()
    documentCategoryId: string;
}