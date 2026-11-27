import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Put, UseGuards, Req, ParseEnumPipe, ValidationPipe, DefaultValuePipe, ParseBoolPipe, Query } from '@nestjs/common';
import { LodgeService } from './lodge.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { CheckAbilities } from '@eland-property/decorators/check-abilities.decorator';
import { Action } from '@eland-property/ability.factory';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { AssignLodgeAssetsDto } from '../dto/assign-lodge-assets.dto';
import { LodgeAssetType } from '../types/lodge-asset.type';

@Controller('lodge')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class LodgeController {
  constructor(private readonly lodgeService: LodgeService) {}

    @Get(':lodgeId')
    async getLodge(@Param('lodgeId') lodgeId: string) {
      if (!lodgeId) {
        throw new BadRequestException('Lodge ID is required');
      }
      return this.lodgeService.findOne(lodgeId);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async addLodge(
      @Body() data: any,
      @Req() request: any
    ){
      const { user } = request;
      return this.lodgeService.addNewLodge(user, { ...data });
    }

    @Get('property/:propertyId')
    async getPropertyLodges(
      @Param('propertyId') propertyId: string,
      @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean,
    ) {
      if (!propertyId) {
        throw new BadRequestException('Property ID is required');
      }
      return this.lodgeService.findAllLodges(propertyId, 0, 20, showHiddenAssets);
    }
  
    @Put(':lodgeId')
    async updateLodgeProperty(
      @Param('lodgeId') lodgeId: string,
      @Body() data: any
    ) {
      return this.lodgeService.updateLodge(lodgeId, data);
    }
  
    @Delete(':lodgeId')
    @CheckAbilities({action: Action.Delete, subject: Lodge})
    async removeLodgeProperty(
      @Param('lodgeId') lodgeId: string
    ) {
      if (!lodgeId) {
        throw new BadRequestException('Lodge ID is required');
      }
      return this.lodgeService.removeLodge(lodgeId);
    }

    @Post(':lodgeId/assets/:assetType/assign')
    @CheckAbilities({action: Action.Update, subject: Lodge})
    async assignLodgeAssets(
      @Param('lodgeId') lodgeId: string,
      @Param('assetType', new ParseEnumPipe(LodgeAssetType)) assetType: LodgeAssetType,
      @Body(new ValidationPipe({ whitelist: true, transform: true })) data: AssignLodgeAssetsDto
    ){
      return this.lodgeService.assignLodgeAssets(lodgeId, assetType, data.assetIds);
    }

    @Post(':lodgeId/assets/:assetType/remove')
    @CheckAbilities({action: Action.Update, subject: Lodge})
    async removeLodgeAssets(
      @Param('lodgeId') lodgeId: string,
      @Param('assetType', new ParseEnumPipe(LodgeAssetType)) assetType: LodgeAssetType,
      @Body(new ValidationPipe({ whitelist: true, transform: true })) data: AssignLodgeAssetsDto
    ){
      return this.lodgeService.removeLodgeAssets(lodgeId, assetType, data.assetIds);
    }

    @Get(':lodgeId/assets/:assetType')
    @CheckAbilities({action: Action.Read, subject: Lodge})
    async getLodgeAssets(
      @Param('lodgeId') lodgeId: string,
      @Param('assetType', new ParseEnumPipe(LodgeAssetType)) assetType: LodgeAssetType
    ){
      return this.lodgeService.getLodgeAssets(lodgeId, assetType);
    }

    @Get(':lodgeId/assets/:assetType/available')
    @CheckAbilities({action: Action.Read, subject: Lodge})
    async getAvailableLodgeAssets(
      @Param('lodgeId') lodgeId: string,
      @Param('assetType', new ParseEnumPipe(LodgeAssetType)) assetType: LodgeAssetType
    ){
      return this.lodgeService.getAvailableLodgeAssets(lodgeId, assetType);
    }

    @Post(':lodgeId/possession')
    @CheckAbilities({action: Action.Update, subject: Lodge})
    async addPossession(
      @Param('lodgeId') lodgeId: string,
      @Body() data: any,
      @Req() request: any
    ){
      const { user } = request;
      return this.lodgeService.addLodgePossession(user, { ...data, assetId: lodgeId });
    }

    @Delete(':lodgeId/possession/:possessionId')
    @CheckAbilities({action: Action.Update, subject: Lodge})
    async RemovePossession(
      @Param('lodgeId') lodgeId: string,
      @Param('possessionId') possessionId: string,
    ){
      return this.lodgeService.removeLodgePossession(lodgeId, possessionId);
    }

    @Get(':lodgeId/possessions')
    @CheckAbilities({action: Action.Read, subject: Lodge})
    async getLodgePossessions(
      @Param('lodgeId') lodgeId: string
    ){
      return this.lodgeService.getLodgePossession(lodgeId);
    }
}
