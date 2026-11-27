import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseBoolPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { AuthGuard } from '@nestjs/passport';
import { CheckAbilities } from '@eland-property/decorators/check-abilities.decorator';
import { Action } from '@eland-property/ability.factory';
import { StorageUnit } from '@eland-property/entities/storage.entity';

@Controller('storage')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post()
  async addStorage(
    @Req() request: any,
    @Body() data: any
  ){
    const { user } = request;
    return this.storageService.addNewStorage(user, data);
  }

  @Put(':storageId')
  async updateStorage(
    @Req() request: any,
    @Param('storageId') storageId: string,
    @Body() data: any
  ){
    const { user } = request;
    return this.storageService.upateStorage(user, storageId, data)
  }

  @Delete(':storageId')
  async removeStorage(
    @Req() request: any,
    @Param('storageId') storageId: string
  ){
    const { user } = request;
    return this.storageService.removeStorage(user, storageId);
  }

  @Get('property/:propertyId')
  async getPropertyStorage(
    @Req() request: any,
    @Param('propertyId') propertyId: string,
    @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean
  ){
    const { user } = request;
    return this.storageService.findPropertyStorage(user, propertyId, showHiddenAssets);
  }
  
}
