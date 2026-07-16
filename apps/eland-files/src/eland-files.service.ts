import { Injectable, Inject, NotFoundException, InternalServerErrorException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { STORAGE_SERVICE_TOKEN, IStorageService } from './interfaces/storage.interface';
import { ProtectedDocument } from './entities/protected-document.entity';
import { Album, AlbumCategory } from './entities/album.entity';
import { join } from 'path';
import * as fs from 'fs/promises';
import { ConfigService } from '@nestjs/config';
import { UploadOptions } from './interfaces/upload-options.interface';
import { createReadStream, ReadStream } from 'fs';
import { DocumentCategory } from './entities/document-category.entity';
import sharp = require('sharp');
import * as crypto from 'crypto';

@Injectable()
export class ElandFilesService {
  private readonly logger = new Logger(ElandFilesService.name);

  constructor(
    @InjectRepository(ProtectedDocument)
    private readonly protectedRepo: Repository<ProtectedDocument>,
    @InjectRepository(DocumentCategory)
    private readonly mediaCategoryRepo: Repository<DocumentCategory>,
    @InjectRepository(Album)
    private readonly albumRepo: Repository<Album>,
    @Inject(STORAGE_SERVICE_TOKEN) 
    private readonly storageService: IStorageService,
    private readonly configService: ConfigService
  ) {}

  /**
   * 
   * @param fileId 
   * @returns 
   */
  async deleteFile(fileId: string) {
      const file = await this.protectedRepo.findOne({ where: {id: fileId }});
      if (!file) throw new BadRequestException('File not found');

      // Delete physical file from the disk
      const fileIsDeleted = await this.storageService.deleteFile(file.path);
      
      if(fileIsDeleted){
        return await this.protectedRepo.delete({ id: fileId })
      }else{
        throw new Error('Failed to delete file on disk');
      }
  }

/**
   * Bulk deletes files by their IDs efficiently.
   * @param user 
   * @param fileIds 
   * @returns 
   */
  async bulkDeleteFiles(fileIds: string[]) {
    if (!fileIds || fileIds.length === 0) {
      return { success: true, message: 'No files provided for deletion' };
    }

    const files = await this.protectedRepo.find({
      where: { id: In(fileIds) }
    });

    if (files.length === 0) {
      throw new BadRequestException('No matching files found');
    }

    const deletionResults = await Promise.allSettled(
      files.map(file => this.storageService.deleteFile(file.path))
    );

    const successfullyDeletedIds: string[] = [];
    
    files.forEach((file, index) => {
      const result = deletionResults[index];
      if (result.status === 'fulfilled' && result.value) {
        successfullyDeletedIds.push(file.id);
      } else {
        // Log the error for specific files if needed, without crashing the whole process
        console.error(`Failed to delete physical file at ${file.path}`);
      }
    });

    // 4. Bulk delete successfully removed files from the database in one shot
    if (successfullyDeletedIds.length > 0) {
      await this.protectedRepo.delete(successfullyDeletedIds);
    }

    return {
      totalRequests: fileIds.length,
      successfulRequests: successfullyDeletedIds.length,
      failed: fileIds.length - successfullyDeletedIds.length
    };
  }

  // eland-files.service.ts
  async uploadMedia(file: Express.Multer.File, ownerId: string, options: UploadOptions) {

      if (!file.mimetype.startsWith('image/')) {
          throw new BadRequestException('Not an image file - only media uploads allowed');
      }

      // Generate a unique filename if Multer didn't provide one (for Memory Storage)
      if (!file.filename) {
          const crypto = require('crypto');
          const extension = file.originalname.split('.').pop();
          const randomId = crypto.randomBytes(16).toString('hex');
          file.filename = `${randomId}.${extension}`;
      }

      // 1. Save physical file/metadata via storage service
      const storageDetails = await this.storageService.saveProtectedFile(
          file,
          ownerId,
          options
      );
      
      const media = this.protectedRepo.create({
          ownerId,
          path: storageDetails.path,
          filename: storageDetails.filename,
          originalName: storageDetails.originalName,
          mimeType: storageDetails.mimetype,
          album: null,
      });

      return { 
        status: 201,
        data: await this.protectedRepo.save(media) 
      };
  }

  /**
   * Generates a readable stream for a protected file
   * @param fileId The UUID of the ProtectedDocument
   */
  async getFileStream(fileId: string): Promise<{ stream: ReadStream; mimeType: string; fileName: string }> {
    // 1. Find the document record in the database
    const doc = await this.protectedRepo.findOne({ where: { id: fileId } });
    
    if (!doc) {
      throw new NotFoundException('File record not found in database');
    }

    // 2. Resolve the absolute path
    const root = this.configService.get<string>('PROTECTED_DOCUMENT_ROOT');
    const absoluteFilePath = join(root, doc.path);

    // 3. Verify the file actually exists on the filesystem
    try {
      await fs.access(absoluteFilePath);
    } catch (err) {
      this.logger.error(`Physical file missing at: ${absoluteFilePath}`);
      throw new NotFoundException('File content missing on storage');
    }

    return {
      stream: createReadStream(absoluteFilePath),
      mimeType: doc.mimeType,
      fileName: doc.originalName,
    };
  }

  /**
   * 
   * @param file 
   * @param ownerId 
   * @param options 
   * @returns 
   */
  async uploadThumbnail(file: Express.Multer.File, ownerId: string, options: UploadOptions) {
    if (!file.mimetype.startsWith('image/')) {
        throw new BadRequestException('Not an image file - only images can have thumbnails');
    }

    // 🎯 Determine the image input source (use file.path if file.buffer is undefined)
    const imageSource = file.buffer || file.path;

    if (!imageSource) {
        throw new BadRequestException('Image source could not be resolved from memory or disk storage');
    }

    try {
        // 1. Sharp reads directly from the disk path file string smoothly!
        const thumbnailBuffer = await sharp(imageSource)
            .resize(300, 300, {
                fit: 'cover',
                position: 'center'
            })
            .webp({ quality: 80 })
            .toBuffer();

        // 2. Since your existing storage flow expects an actual file layout...
        // We assign the new thumbnail details back to the Multer file object
        file.buffer = thumbnailBuffer;
        file.size = thumbnailBuffer.length;
        file.mimetype = 'image/webp';

        const randomId = crypto.randomBytes(16).toString('hex');
        const originalNameBase = file.originalname.split('.').shift() || 'thumbnail';
        
        file.filename = `thumb_${randomId}.webp`;
        file.originalname = `thumb_${originalNameBase}.webp`;

        // 3. Save physical processed thumbnail file via your custom storage service logic
        const storageDetails = await this.storageService.saveProtectedFile(
            file,
            ownerId,
            options
        );

        // 🧹 CLEANUP BONUS: If Multer created an original temp file on disk,
        // delete it now so your local storage directory doesn't fill up with duplicates!
        if (file.path) {
            await fs.unlink(file.path).catch(() => {
                // Silent catch just in case it was already moved or deleted by storageService
            });
        }
        
        // 4. Save metadata registry entry
        const media = this.protectedRepo.create({
            ownerId,
            path: storageDetails.path,
            filename: storageDetails.filename,
            originalName: storageDetails.originalName,
            mimeType: storageDetails.mimetype,
            album: null,
        });

        return { 
            status: 201,
            data: await this.protectedRepo.save(media) 
        };

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        throw new BadRequestException(`Media upload pipeline failed: ${errorMessage}`);
    }
  }

  /**
   * Fetches multiple files and converts them to base64
   */
  async getMediaBatch(fileIds: string[]): Promise<any[]> {
    const protectedRoot = this.configService.get<string>('PROTECTED_DOCUMENT_ROOT');
    
    // Using TypeORM IN operator instead of Mongoose $in
    const docs = await this.protectedRepo.createQueryBuilder('doc')
      .where("doc.id IN (:...ids)", { ids: fileIds })
      .getMany();

    const batchPromises = docs.map(async (doc) => {
      const absoluteFilePath = join(protectedRoot, doc.path);
      try {
        const buffer = await fs.readFile(absoluteFilePath);
        return {
          fileId: doc.id,
          mimetype: doc.mimeType,
          originalName: doc.originalName,
          base64: buffer.toString('base64'),
        };
      } catch (error) {
        if (error === 'ENOENT') {
          this.logger.warn(`File missing at: ${absoluteFilePath}`);
          return null;
        }
        throw new InternalServerErrorException(`Processing failed for ${doc.id}`);
      }
    });

    const results = await Promise.all(batchPromises);
    return results.filter(Boolean);
  }

  async getCategories_(user: any){
    let categories: any = [];
    if(user?.ownerId){
      categories = await this.mediaCategoryRepo.findBy({ownerId: user.ownerId});
    }

    return {
      data: categories
    }
  }
}