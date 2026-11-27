import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ElandPropertyService } from './eland-property.service';
import { AssetsService } from './assets/assets.service';
import { AssetType } from './types/asset-type.type';

@Controller('properties')
export class PublicPropertiesController {
  constructor(
    private readonly elandPropertyService: ElandPropertyService,
    private readonly assetsService: AssetsService,
  ) {}

  @Get('countries')
  listPublicCountries(@Query('lang') lang?: string) {
    return this.elandPropertyService.listPublicCountries(lang);
  }

  @Get('public')
  listPublicProperties(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.elandPropertyService.listPublicProperties(countryId, page, limit);
  }

  @Get('assets/bedrooms')
  getBedrooms(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(AssetType.BEDROOM, countryId, page, limit, propertyId);
  }

  @Get('assets/lodges')
  getLodges(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(AssetType.LODGE, countryId, page, limit, propertyId);
  }

  @Get('assets/parkings')
  getParkings(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(AssetType.PARKING, countryId, page, limit, propertyId);
  }

  @Get('assets/amenities')
  getAmenities(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(AssetType.AMENITY, countryId, page, limit, propertyId);
  }

  @Get('assets/storages')
  getStorages(
    @Query('countryId', ParseUUIDPipe) countryId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('propertyId', new ParseUUIDPipe({ optional: true })) propertyId?: string,
  ) {
    return this.assetsService.findPublicAssets(AssetType.STORAGE, countryId, page, limit, propertyId);
  }
}