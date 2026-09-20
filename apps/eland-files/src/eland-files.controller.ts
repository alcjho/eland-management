import { 
    Controller, Body, Post, Delete, Param, UseGuards, 
    UseInterceptors, UploadedFile, Inject, 
    BadRequestException, Logger, 
    Req,
    Get,
    Res
} from '@nestjs/common';
import { ElandFilesService } from './eland-files.service';
import { JwtAuthGuard } from './guards/jwt.guard'; // Ensure this handles your JWT
import { IStorageService, STORAGE_SERVICE_TOKEN } from './interfaces/storage.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { LocalStorageService } from './local-storage.service';
import { UploadOptions } from './interfaces/upload-options.interface';
import { Response } from 'express';
import { StreamableFile } from '@nestjs/common';
import { promises as fs } from 'fs';
import sharp = require('sharp');

@Controller('files')
export class ElandFilesController {
    private readonly logger = new Logger(ElandFilesController.name);

    constructor(
        private readonly documentsService: ElandFilesService,
        @Inject(STORAGE_SERVICE_TOKEN) private readonly storageService: IStorageService,
        private readonly configService: ConfigService, 
    ) {}

    /**
     * Upload a picture to a specific album.
     * Request includes: albumId in params, file in body.
     */
    @Post('album/:albumId/upload')
    @UseGuards(JwtAuthGuard)
    // Uses the Multer engine from LocalStorageService to handle file uploads directly to disk with proper destination logic
    @UseInterceptors(FileInterceptor('file', 
        { 
            storage: new LocalStorageService(new ConfigService()).getMulterStorageEngine(),
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit, adjust as needed
        })
    ) 
    async uploadToAlbum(
        
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UploadOptions, // Typically extracted from JWT req.user in production
        @Param('albumId') albumId: string,
        @Req() req: any
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const { ownerId } = req.user;
        
        // The service now handles the Postgres logic and relationship
        //return this.documentsService.uploadFileToAlbum(file, albumId, ownerId, body);
    }

    /**
     * Remove media from an existing album
     * Request includes: albumId and fileId in params.
     */
    @Delete('media/:fileId')
    @UseGuards(JwtAuthGuard)
    async removeFile(
        @UploadedFile() file: Express.Multer.File,
        @Param('fileId') fileId: string
    ) {      
        return this.documentsService.deleteFile(fileId);
    }

     /**
     * Remove all medias from an array of uuid
     */
    @Post('media/bulk-remove')
    @UseGuards(JwtAuthGuard)
    async bulkDeleteFiles(
       @Body() files: string[]
    ) {      
        return this.documentsService.bulkDeleteFiles(files);
    }

    @Post('media/upload')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file', 
        { 
            storage: new LocalStorageService(new ConfigService()).getMulterStorageEngine(),
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit, adjust as needed
        })
    )
    async uploadMedia(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UploadOptions, // e.g. 'property', 'lodge', etc.
        @Req() req: any
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const { ownerId } = req.user;

        const sourceBuffer = file.path ? await fs.readFile(file.path) : file.buffer;
        if (!sourceBuffer) {
            throw new BadRequestException('Uploaded file data is unavailable');
        }

        const originalBaseName = file.originalname.split('.').shift() || 'image';
        const webpBuffer = await sharp(sourceBuffer)
            .webp({ quality: 80 })
            .toBuffer();

        const webpFileMock: Express.Multer.File = {
            ...file,
            buffer: webpBuffer,
            path: undefined,
            mimetype: 'image/webp',
            filename: `${originalBaseName}.webp`,
            originalname: `${originalBaseName}.webp`,
            size: webpBuffer.length,
        };

        return this.documentsService.uploadMedia(webpFileMock, ownerId, body);
    }

    @Post('media/upload-cover')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file', 
        { 
            storage: new LocalStorageService(new ConfigService()).getMulterStorageEngine(),
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit, adjust as needed
        })
    )
    async uploadMediaCover(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UploadOptions,
        @Req() req: any
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }
        
        const { ownerId } = req.user;

        try {
            // Read the uploaded temp file into memory so thumbnail generation
            // doesn't race with the original file move/rename operation.
            const sourceBuffer = file.path ? await fs.readFile(file.path) : file.buffer;
            if (!sourceBuffer) {
                throw new BadRequestException('Uploaded file data is unavailable');
            }

            const originalBaseName = file.originalname.split('.').shift() || 'image';
            const originalWebpBuffer = await sharp(sourceBuffer)
                .webp({ quality: 80 })
                .toBuffer();

            const originalFileMock: Express.Multer.File = {
                ...file,
                buffer: originalWebpBuffer,
                path: undefined,
                mimetype: 'image/webp',
                filename: `${originalBaseName}.webp`,
                originalname: `${originalBaseName}.webp`,
                size: originalWebpBuffer.length,
            };

            const thumbnailFileMock: Express.Multer.File = {
                ...file,
                buffer: sourceBuffer,
                path: undefined,
                mimetype: file.mimetype,
                filename: file.filename,
                originalname: file.originalname,
                size: file.size,
            };

            // 🔥 Fire both uploads asynchronously using Promise.all for raw execution speed
            const [originalMedia, thumbnailMedia] = await Promise.all([
                this.documentsService.uploadMedia(originalFileMock, ownerId, body),
                this.documentsService.uploadThumbnail(thumbnailFileMock, ownerId, body)
            ]);

            console.log('Original Media Upload Result:', originalMedia);
            // Return a combined dataset so the frontend has access to both IDs
            return {
                code: 201,
                message: 'Cover image and thumbnail processed successfully',
                data: {
                    original: originalMedia.data,
                    thumbnail: thumbnailMedia.data
                }
            };

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
            throw new BadRequestException(`Media upload pipeline failed: ${errorMessage}`);
        }
    }

    @Post('media/upload-thumbnail')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file', 
        { 
            storage: new LocalStorageService(new ConfigService()).getMulterStorageEngine(),
            limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit, adjust as needed
        })
    )
    async uploadMediaThumbnail(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: UploadOptions, // e.g. 'property', 'lodge', etc.
        @Req() req: any
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }
        
       const { ownerId } = req.user;
        // The service now handles the Postgres logic and relationship
        return this.documentsService.uploadThumbnail(file, ownerId, body);
    }

    @Get('media/download/:id')
    async downloadFile(
        @Param('id') id: string, 
        @Res({ passthrough: true }) res: Response
    ) {
        const fileData = await this.documentsService.getFileStream(id);

        // Set headers so the browser knows how to handle the data
        res.set({
            'Content-Type': fileData.mimeType,
            'Content-Disposition': `inline; filename="${fileData.fileName}"`,
            'Cache-Control': 'private, max-age=86400'
        });

        return new StreamableFile(fileData.stream);
    }

    @Get('media/stream/:id')
    async streamFile(
        @Param('id') id: string, 
        @Res({ passthrough: true }) res: Response
    ) {
        const fileData = await this.documentsService.getFileStream(id);

        // Set headers so the browser knows how to handle the data
        res.set({
            'Content-Type': fileData.mimeType,
            'Content-Disposition': `inline; filename="${fileData.fileName}"`,
            'Cache-Control': 'private, max-age=86400'
        });

        return new StreamableFile(fileData.stream);
    }

    /**
     * Get a batch of media as base64 strings for the frontend gallery.
     * Replaces the old Mongoose batch-by-entity logic.
     */
    @Post('media/batch')
    @UseGuards(JwtAuthGuard)
    async getMediaBatch(@Body('fileIds') fileIds: string[]) {
        if (!Array.isArray(fileIds) || fileIds.length === 0) {
            return [];
        }
        
        return this.documentsService.getMediaBatch(fileIds);
    }
}