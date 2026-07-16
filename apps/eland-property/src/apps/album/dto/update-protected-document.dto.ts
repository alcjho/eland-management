import { PartialType } from "@nestjs/mapped-types";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CreateProtectedDocumentDto } from "./create-protected-document";

export class UpdateProtectedDocumentDto extends PartialType(CreateProtectedDocumentDto) {
    @IsString()
    @IsOptional()
    resourceAlbumId?: string;
        
    @IsString()
    @IsNotEmpty()
    originalName?: string;

    @IsString()
    @IsNotEmpty()
    description?: string;

    @IsString()
    @IsNotEmpty()
    mimeType?: string;

    @IsString()
    @IsNotEmpty()
    storageKey?: string;

    @IsString()
    documentCategoryId?: string;
}