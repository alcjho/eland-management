import { PartialType } from "@nestjs/mapped-types";
import { IsOptional, IsString } from "class-validator";
import { CreateDocumentCategoryDto } from "./create-document-category.dto";

export class UpdateDocumentCategoryDto extends PartialType(CreateDocumentCategoryDto) {
    @IsString()
    @IsOptional()
    userId?: string;

    @IsString()
    @IsOptional()
    ownerId?: string;

    @IsString()
    @IsOptional()
    name?: string;

    @IsOptional()
    description?: string;
}