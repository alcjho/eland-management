import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { AssetsService } from './assets/assets.service';
import { LodgeService } from './lodge/lodge.service';
import { ParseAssetTypePipe } from './pipes/parse-asset-type.pipe';
import { AssetType } from './types/asset-type.type';

@Controller('public-assets')
export class PublicAssetsController {
  constructor(
    private readonly assetsService: AssetsService,
    private readonly lodgeService: LodgeService,
  ) {}

  @Get('lodges/:lodgeId')
  getLodgeWithChildren(
    @Param('lodgeId', ParseUUIDPipe) lodgeId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.lodgeService.findPublicLodgeWithChildren(lodgeId, page, limit, propertyId);
  }

  @Get(':type')
  getPublicAssets(
    @Param('type', ParseAssetTypePipe) serviceType: AssetType,
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(serviceType, countryId, page, limit, propertyId);
  }

  @Get(':type/:assetId')
  getPublicAsset(
    @Param('type', ParseAssetTypePipe) serviceType: AssetType,
    @Param('assetId', ParseUUIDPipe) assetId: string,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssetById(serviceType, assetId, propertyId);
  }
}