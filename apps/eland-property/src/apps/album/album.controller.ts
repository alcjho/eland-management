import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UsePipes, ValidationPipe, Query } from '@nestjs/common';
import { AlbumService } from './album.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { Req } from '@nestjs/common';
import { CreateDocumentCategoryDto } from './dto/create-document-category.dto';
import { UpdateDocumentCategoryDto } from './dto/update-document-category.dto';
import { CreateProtectedDocumentDto } from './dto/create-protected-document';
import { UpdateProtectedDocumentDto } from './dto/update-protected-document.dto';
import { Album } from './entities/album.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';
import { SearchAlbumDto } from './dto/search-album.dto';
import { DetachResourceDto } from './dto/detach-resource.dto';
import { AddMediaToAlbumDto } from './dto/add-media-to-album.dto';

 @UseGuards(JwtAuthGuard, AbilitiesGuard)
@Controller('album')
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}

  @Post()
 
  create(
    @Body() createAlbumDto: CreateAlbumDto,
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.create(user, createAlbumDto);
  }

  @Post(':albumId/attach')
  addResourceAlbum(
    @Param('albumId') albumId: string,
    @Body() data : any,
    @Req() request: any
  ){
    const { user } = request;

    return this.albumService.attachResourceToAlbum(user, albumId, data);
  }

  @Post(':albumId/detach')
  @UsePipes(new ValidationPipe({ transform: true }))
  detachResourceFromAlbum(
    @Param('albumId') albumId: string,
    @Body() payload: DetachResourceDto,
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.detachResourceFromAlbum(user, albumId, payload);
  }

  @Post(':albumId/media')
  addFileToAlbum(
    @Param('albumId') albumId: string,
    @Body() payload: AddMediaToAlbumDto,
    @Req() request: any
  ){

    const { user } = request;
    const { resourceId, ...rest } = payload;

    return this.albumService.addMediaToResourceAlbum(user, albumId, resourceId, rest);
  }

  @Get()
  findAll(
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.albumService.findOne(id);
  }

  @Get(':resourceType/search')
  @UsePipes(new ValidationPipe({ transform: true }))
  searchAlbums(
    @Param('resourceType') resourceType: string, 
    @Query() queryDto: SearchAlbumDto,
    @Req() request: any
  ){
    const { user } = request;
    return this.albumService.searchAlbums(user, queryDto.query, resourceType as LeaseLabel);
  }

  @Get('resource/:resourceId')
  findAlbumByResourceId(@Param('resourceId') resourceId: string) {
    return this.albumService.findAlbumByResourceId(resourceId);
  }

  @Get('resource-album/:resourceId/:assetAlbumId')
  getAlbumMedia(
    @Param('resourceId') resourceId: string,
    @Param('assetAlbumId') albumId: string,
    @Req() request: any
  ){
      const { user } = request;
      return this.albumService.findAlbumMedia(user, resourceId, albumId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAlbumDto: UpdateAlbumDto) {
    return this.albumService.update(id, updateAlbumDto);
  }

  @Patch('media/:id')
  updateMediaByStorageKey (
    @Param('id') id: string, @Body() updateMediaDto: UpdateProtectedDocumentDto
  ){
    return this.albumService.updateMediaByStorageKey(id, updateMediaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.albumService.remove(id);
  }

  @Delete('storage/:storagekey')
  removeFromAlbum(@Param('storagekey') storagekey: string) {
    return this.albumService.deleteMediaFromResourceAlbum(storagekey);
  }

  // create document category
  @Post('document/category')
  createDocumentCategory(
    @Body() createDocumentCategoryDto: CreateDocumentCategoryDto,
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.createDocumentCategory(user, createDocumentCategoryDto);
  }

  // update document category
  @Patch('document/category/:id')
  updateDocumentCategory(
    @Param('id') id: string,
    @Body() updateDocumentCategoryDto: UpdateDocumentCategoryDto
  ) {
    return this.albumService.updateDocumentCategory(id, updateDocumentCategoryDto);
  }

  // delete document category
  @Delete('document/category/:id')
  deleteDocumentCategory(@Param('id') id: string) {
    return this.albumService.deleteDocumentCategory(id);
  }

  // get all document categories for a user
  @Get('document/categories')
  getDocumentCategories(
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.getDocumentCategories(user);
  }

  @Post('document/protected')
  createProtectedDocument(
    @Body() createProtectedDocumentDto: CreateProtectedDocumentDto,
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.createProtectedDocument(user, createProtectedDocumentDto);
  }

  @Patch('document/protected/:id')
  updateProtectedDocument(
    @Param('id') id: string,
    @Body() updateProtectedDocumentDto: CreateProtectedDocumentDto
  ) {
    return this.albumService.updateProtectedDocument(id, updateProtectedDocumentDto);
  }

  @Delete('document/protected/:id')
  deleteProtectedDocument(@Param('id') id: string) {
    return this.albumService.deleteProtectedDocument(id);
  }

  @Get(':assetAlbumId/documents')
  getProtectedDocumentsByAlbum(@Param('assetAlbumId') assetAlbumId: string) {
    return this.albumService.getProtectedDocumentsByAlbum(assetAlbumId);
  }

  @Get('type-exists/:resourceType')
  findAlbumByResourceType (
    @Param('resourceType') resourceType: string,
    @Req() request: any
  ) {
    const { user } = request;
    return this.albumService.findAlbumByResourceType(resourceType as LeaseLabel);
  }

  @Patch(':albumId/status')
  updateAlbumStatus(
    @Param('albumId') albumId: string,
    @Body() updateAlbumDto: UpdateAlbumDto
  ) {
    return this.albumService.update(albumId, updateAlbumDto);
  }
}
