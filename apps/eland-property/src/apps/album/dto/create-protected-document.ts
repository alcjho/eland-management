import { IsNotEmpty, IsString } from "class-validator";

export class CreateProtectedDocumentDto {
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