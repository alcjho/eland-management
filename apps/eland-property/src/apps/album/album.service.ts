import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { Album } from './entities/album.entity';
import { ILike, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';
import { CreateDocumentCategoryDto } from './dto/create-document-category.dto';
import { UpdateDocumentCategoryDto } from './dto/update-document-category.dto';
import { DocumentCategory } from './entities/document-category.entity';
import { CreateProtectedDocumentDto } from './dto/create-protected-document';
import { ProtectedDocument } from './entities/protected-document.entity';
import { UpdateProtectedDocumentDto } from './dto/update-protected-document.dto';
import { ResourceAlbum } from './entities/resource-album.entity';
import { AnyARecord } from 'node:dns';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';
import { AddMediaToAlbumDto } from './dto/add-media-to-album.dto';

@Injectable()
export class AlbumService {
  constructor(
    @InjectRepository(Album) private readonly albumRepo: Repository<Album>,
    @InjectRepository(ResourceAlbum) private readonly resourceAlbumRepo: Repository<ResourceAlbum>,
    @InjectRepository(DocumentCategory) private readonly documentCategoryRepo: Repository<DocumentCategory>,
    @InjectRepository(ProtectedDocument) private readonly protectedDocumentRepo: Repository<ProtectedDocument>,
    private readonly logger: Logger
  ) {}  


  create(user: any, createAlbumDto: CreateAlbumDto) {
    if(!createAlbumDto) {
      throw new BadRequestException('Missing required fields to create album');
    }

    // create a new album entity
    try {
      const album = this.albumRepo.create({
        resourceType: createAlbumDto?.resourceType?.toLowerCase(),
        ...createAlbumDto,
        userId: user.id,
        ownerId: user.ownerId,
      });

      // save the album to the database
      return this.albumRepo.save(album); 
    } catch (error) {
      this.logger.error('Error creating album:', error);
    }
  }

  async findAll(user: any) {
    // return all user albums from the database
    try {      
      const albums = await this.albumRepo.find({ where: { ownerId: user.ownerId } });
      return {
        code: 200,
        data: albums,
      };
    } catch (error) {
      this.logger.error('Error fetching albums:', error);
      throw new BadRequestException('Could not fetch albums');
    }
  }

  async findOne(id: string) {
    // find album with relations to documents and categories
    const album = await this.albumRepo.findOne({ 
      where: { id }
    });

    if (!album) {
      throw new BadRequestException(`Album with id ${id} not found`);
    }

    return {
      code: 200,
      data: album,
    };
  }

/**
   * Searches global master albums by partial name match and resource type layout.
   * * @param query The text string fragment to match against the album name
   * @param resourceType Optional filter to match structural contexts (e.g., 'lodge')
   */
  async searchAlbums(user: any, query: string, resourceType?: LeaseLabel) {
    // Return early if the query string doesn't meet minimum length constraints
    if (!query || query.trim().length < 3) {
      return { code: 200, data: [] };
    }

    const trimmed = query.trim();
    const searchPattern = `%${trimmed}%`;

    // Construct dynamic where criteria (use ILike for case-insensitive search)
    const whereConditions: any = {
      album_name: ILike(searchPattern),
      ownerId: user.ownerId,
    };

    // If a resource context filter is specified, enforce it (normalize when a string)
    if (resourceType) {
        whereConditions.resourceType = resourceType;
    }

    // Optional: Enforce that only 'enabled' master templates can be discovered
    // whereConditions.enabled = true;
    this.logger.debug(`searchAlbums where: ${JSON.stringify(whereConditions)}`);

    const albums = await this.albumRepo.find({
      where: whereConditions,
      order: {
        album_name: 'ASC',
      },
      take: 10,
    });

    this.logger.debug(`searchAlbums found ${albums?.length ?? 0} albums`);
    return { code: 200, data: albums };
  }

  async findAlbumByResourceId(resourceId: string) {
    const resourceAlbums = await this.resourceAlbumRepo.find({
      where: { resourceId },
      relations: ['album', 'documents'], // 'documents' comes from resource_albums, 'album' links to albums
    });

    const albums = resourceAlbums.map((ra) => {
      return {
        ...ra.album,
        documents: ra.documents || [],
      };
    });

    return { 
      code: 200, 
      data: albums 
    };
  }

  async update(id: string, updateAlbumDto: UpdateAlbumDto) {
    if(!updateAlbumDto) {
      throw new BadRequestException('Missing at least one field to update album');
    }
    
    // partial update an album by id
    try {
      const album = await this.albumRepo.preload({
                id,
                ...updateAlbumDto
            });
      if (!album) {
        throw new BadRequestException(`Album with id ${id} not found`);
      }

      return this.albumRepo.save(album);
    } catch (error) {
      this.logger.error(`Error updating album with id ${id}:`, error);
      throw new BadRequestException('Could not update album');
    }
  }

  async updateMediaByStorageKey(storageKey: string, updateMediaDto: UpdateProtectedDocumentDto) {
    try {
      const media = await this.protectedDocumentRepo.findOneBy({ storageKey });
      if (!media) {
        throw new BadRequestException(`Album with id ${storageKey} not found`);
      }

      const mergedMedia = this.protectedDocumentRepo.merge(media, updateMediaDto);
      return this.protectedDocumentRepo.save(mergedMedia);
    } catch (error) {
      this.logger.error(`Error updating Media with storage key ${storageKey}:`, error);
    }
  }

    async updateMedia(id: string, updateMediaDto: UpdateProtectedDocumentDto) {
    try {
      const media = await this.protectedDocumentRepo.preload({
                id,
                ...updateMediaDto
            });
      if (!media) {
        throw new BadRequestException(`Album with id ${id} not found`);
      }

      return this.protectedDocumentRepo.save(media);
    } catch (error) {
      this.logger.error(`Error updating Media with id ${id}:`, error);
    }
  }

  remove(id: string) {    // delete an album by id
    return this.albumRepo.delete(id); 
  }

  // create document category
  createDocumentCategory(user: any, createDocumentCategoryDto: CreateDocumentCategoryDto) {
    if(!createDocumentCategoryDto) {
      throw new BadRequestException('Missing required fields to create document category');
    }

    // create a new document category entity
    try {
      const documentCategory = this.documentCategoryRepo.create({
        ...createDocumentCategoryDto,
        userId: user.id,
        ownerId: user.ownerId,
      });
      // save the document category to the database
      return this.documentCategoryRepo.save(documentCategory);
    } catch (error) {
      this.logger.error('Error creating document category:', error);
      throw new BadRequestException('Could not create document category, check required fields');
    }
  }

  // create update document category
  async updateDocumentCategory(id: string, updateDocumentCategoryDto: UpdateDocumentCategoryDto) {
    // partial update a document category by id
    try {
      const documentCategory = await this.documentCategoryRepo.preload({
        id,
        ...updateDocumentCategoryDto
      });
      if (!documentCategory) {
        throw new BadRequestException(`Document category with id ${id} not found`);
      }
      return this.documentCategoryRepo.save(documentCategory);
    } catch (error) {
      this.logger.error(`Error updating document category with id ${id}:`, error);
      throw new BadRequestException('Could not update document category');
    }
  }

  // delete document category by id
  deleteDocumentCategory(id: string) {
    try {
      return this.documentCategoryRepo.delete(id);
    } catch (error) {
      this.logger.error(`Error deleting document category with id ${id}:`, error);
      throw new BadRequestException('Could not delete document category');
    }
  }

  // get all document categories for a user
  async getDocumentCategories(user: any) {
    try {
      const documentCategories = await this.documentCategoryRepo.find({ where: { ownerId: user.ownerId } });
      return {
        code: 200,
        data: documentCategories,
      };
    } catch (error) {
      this.logger.error('Error fetching document categories:', error);
      throw new BadRequestException(`Could not fetch document categories for this user profile`);
    }
  }

  async createProtectedDocument(user: any, createProtectedDocumentDto: CreateProtectedDocumentDto) {
    // create a protected document and associate it with an album and category
    if(!createProtectedDocumentDto) {
      throw new BadRequestException('Missing required fields to create protected document');
    }

    try {
      // find the album and category to associate with the document
      const album = await this.albumRepo.findOne({ where: { id: createProtectedDocumentDto.resourceAlbumId } });
      const category = await this.documentCategoryRepo.findOne({ where: { id: createProtectedDocumentDto.documentCategoryId } });

      if (!album) {
        throw new BadRequestException(`Album with id ${createProtectedDocumentDto.resourceAlbumId} not found`);
      }

      if (!category) {
        throw new BadRequestException(`Document category with id ${createProtectedDocumentDto.documentCategoryId} not found`);
      }

      // create the protected document
      const protectedDocument = this.protectedDocumentRepo.create({
        ...createProtectedDocumentDto,
        userId: user.id,
        ownerId: user.ownerId
      });

      return this.protectedDocumentRepo.save(protectedDocument);
    } catch (error) {
      this.logger.error('Error creating protected document:', error);
      throw new BadRequestException('Could not create protected document');
    }
  }

  async updateProtectedDocument(id: string, updateProtectedDocumentDto: CreateProtectedDocumentDto) {
    // update a protected document and its associations
    try {
      const protectedDocument = await this.protectedDocumentRepo.preload({
        id,
        ...updateProtectedDocumentDto,
      });
      if (!protectedDocument) {
        throw new BadRequestException(`Protected document with id ${id} not found`);
      }
      return this.protectedDocumentRepo.save(protectedDocument);
    } catch (error) {
      this.logger.error(`Error updating protected document with id ${id}:`, error);
    }
  }

  async deleteProtectedDocument(id: string) {
    // delete a protected document by id
    try {
      return this.protectedDocumentRepo.delete(id);
    } catch (error) {
      this.logger.error(`Error deleting protected document with id ${id}:`, error);
    }
  }

  async deleteMediaFromResourceAlbum(storageKey: string){
    const media = await this.protectedDocumentRepo.findOne({ where: { storageKey }});
    if(!media){
      throw new BadRequestException("storage key doesn't exist in this album");
    }

    return this.protectedDocumentRepo.delete(media.id);
  }

  /**
   * Resolves and extracts all linked storage document instances mapped underneath 
   * a specific active intermediate junction resource album wrapper record.
   */
  async getProtectedDocumentsByAlbum(resourceAlbumId: string): Promise<ProtectedDocument[]> {
    const resourceAlbum = await this.resourceAlbumRepo.findOne({
      where: { id: resourceAlbumId },
      relations: ['documents'], // Eagerly pull the mapped placeholder records array
    });

    if (!resourceAlbum) {
      throw new BadRequestException(`Resource album mapping layout container with ID "${resourceAlbumId}" not registered.`);
    }

    return resourceAlbum.documents;
  }

  /**
   * Attaches an asset/resource reference wrapper securely to a shared album.
   * Leverages unique checks to verify mappings are not duplicated inside PostgreSQL.
   */
  async attachResourceToAlbum(
    user: any,
    albumId: string,
    data: any
  ): Promise<ResourceAlbum> {
    const { resourceId, resourceType } = data;

    if(!data){
      throw new BadRequestException("Missing resource data. Resource ID and Resource Type")
    }

    const normalizedResourceType = typeof resourceType === 'string'
      ? resourceType.trim().toLowerCase()
      : resourceType;

    const normalizedResourceId = typeof resourceId === 'string'
      ? resourceId.trim()
      : resourceId;

    const existingResourceAlbum = await this.resourceAlbumRepo.findOne({
      where: { resourceId: normalizedResourceId, albumId },
      relations: ['album']
    })

    if(existingResourceAlbum){
      return existingResourceAlbum;
    }

    const relation = this.resourceAlbumRepo.create({
      userId: user.id,
      ownerId: user.ownerId,
      albumId,
      resourceId: normalizedResourceId,
      resourceType: normalizedResourceType as LeaseLabel
    });

    return await this.resourceAlbumRepo.save(relation);
  }

  async detachResourceFromAlbum(
    user: any,
    albumId: string,
    payload: { resourceId: string; resourceType: LeaseLabel }
  ) {
    if (!payload || !payload.resourceId || !payload.resourceType) {
      throw new BadRequestException('Missing required resource detachment payload');
    }

    const normalizedResourceType = payload.resourceType.toString().trim();
    const normalizedResourceId = payload.resourceId.trim();

    const relation = await this.resourceAlbumRepo
      .createQueryBuilder('resource_album')
      .leftJoinAndSelect('resource_album.documents', 'documents')
      .where('resource_album.albumId = :albumId', { albumId })
      .andWhere('resource_album.resourceId = :resourceId', { resourceId: normalizedResourceId })
      .andWhere('LOWER(resource_album.resourceType) = LOWER(:resourceType)', { resourceType: normalizedResourceType })
      .andWhere('resource_album.ownerId = :ownerId', { ownerId: user.ownerId })
      .getOne();

    if (!relation) {
      this.logger.warn(`detachResourceFromAlbum failed: albumId=${albumId}, resourceId=${normalizedResourceId}, resourceType=${normalizedResourceType}, ownerId=${user.ownerId}`);
      throw new BadRequestException(
        `No resource attachment found for album ${albumId} and resource ${normalizedResourceId}`
      );
    }

    await this.resourceAlbumRepo.delete(relation.id);

    // Get storageKey from documents.storageKey and push them to filesToDelete array
   const filesToDelete: string[] = relation.documents.map(document => { 
      return document.storageKey;
    })

    return {
      code: 200,
      data: {
        albumId,
        resourceId: normalizedResourceId,
        resourceType: normalizedResourceType,
        detached: true,
        files: filesToDelete
      },
    };
  }

/**
   * Generates a new protected document metadata record bound to a ResourceAlbum.
   * Typically called after your file microservice or S3 engine returns a unique storage key string.
   */
  async addMediaToResourceAlbum(
    user: any,
    albumId: string,
    resourceId: string,
    payload: CreateProtectedDocumentDto
  ) {
    let result = {};
    console.log(albumId, resourceId);
    // 1. Verify the target ResourceAlbum wrapper exists
    const resourceAlbum = await this.resourceAlbumRepo.findOne({
      where: { albumId, resourceId }
    });

    if (!resourceAlbum) {
      throw new BadRequestException(
        `Cannot add file. Resource album does not exist.`
      );
    }

    // 2. Instantiate and map the new ProtectedDocument object row configuration
    const newDocument = this.protectedDocumentRepo.create({
      userId: user.id,
      ownerId: user.ownerId,
      resourceAlbumId: resourceAlbum.id,
      ...payload
    });

    // 3. Persist the record to the database
    const savedDocument = await this.protectedDocumentRepo.save(newDocument);

    if(savedDocument){
      result = await this.resourceAlbumRepo.findOne({
        where: { albumId, resourceId },
        relations: ['documents']
      });
    }

    return { code: 200, data: result }
  }  

  /**
   * 
   * @param user 
   * @param albumId 
   * @param payload 
   * @returns 
   */
  async addFileToAlbum(user:any, albumId: string, payload: any) {
    // 1. make sure the album exists
    const album = await this.albumRepo.findOne({ where: { id: albumId } });

    if (!album) {
      throw new BadRequestException(`Album with id ${albumId} not found`);
    }

    // 2. create a new protected document with the fileId as storageKey and associate it with the album
    const protectedDocument = this.protectedDocumentRepo.create({
      userId: user.id,
      ownerId: user.ownerId,
      album: album,
      ...payload,
    });
    
    // 3. return the updated album with the new document included in the documents relation
    try {
      await this.protectedDocumentRepo.save(protectedDocument);
      const updatedAlbum = await this.albumRepo.findOne({ 
        where: { id: albumId }, 
        relations: ['documents'] 
      });

      return {
        code: 200,
        data: updatedAlbum
      };
    } catch (error) {
      this.logger.error(`Error adding file to album with id ${albumId}:`, error);
    }
  }

  async findAlbumMedia(user: any, resourceId: string, albumId: string){
    let resourceAlbum = {};
    const { ownerId } = user;
    try{
      resourceAlbum = await this.resourceAlbumRepo.findOne({ 
        where: { albumId, resourceId, ownerId },
        relations: ['documents']
      })
    }catch(err){
      this.logger.error(`Cannot fetch media from resource/album ${resourceId}/${albumId}:`, err);
    }

    return {
      code: 200,
      data: resourceAlbum || {}
    }
  }

  async findAlbumByResourceType(resourceType: LeaseLabel) {
    if(!resourceType){
      throw new BadRequestException('Missing required resource type to search for album');
    }

    const albums = await this.albumRepo.find({
      where: { 
        resourceType: resourceType,
        enabled: true
      }
    });
    
    return {
      code: 200,
      data: albums
    }
  }
}
