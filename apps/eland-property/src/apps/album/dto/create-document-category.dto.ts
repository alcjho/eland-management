// create document category dto
import { IsNotEmpty, IsString } from "class-validator";

export class CreateDocumentCategoryDto {
    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsString()
    @IsNotEmpty()
    ownerId: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNotEmpty()
    description: string;
}