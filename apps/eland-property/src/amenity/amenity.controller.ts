import { Controller, Get, Post, Put, Delete, Logger, Param, Body, Query, Request, BadRequestException, DefaultValuePipe, ParseBoolPipe, UseGuards, ValidationPipe } from '@nestjs/common';
import { AmenityService } from './amenity.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';

@Controller('amenity')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class AmenityController {
  constructor(private readonly amenityService: AmenityService) {}

  @Get('property/:propertyId')
  async getPropertyAmenities(
    @Param('propertyId') propertyId: string,
    @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean
  ) {
    const amenities = await this.amenityService.getAmenities(propertyId, showHiddenAssets);
    return { status: 200, data: amenities };
  }

  @Put(':amenityId')
  async updatePropertyAmenity(
    @Param('amenityId') amenityId: string,
    @Body() data: any
  ) {
    return this.amenityService.updateAmenity(amenityId, data);
  }

  @Post()
  async addPropertyAmenity(
    @Body() data: any) 
  {
    return this.amenityService.addNewAmenity({ ...data });
  }

  @Delete(':amenityId')
  async deletePropertyAmenity(
    @Param('amenityId') amenityId: string
  ){
    return this.amenityService.deleteAmenity(amenityId);
  }

  @Get(':amenityId/features')
  async getAmenityFeatures(
    @Param('propertyId') propertyId: string,
    @Param('amenityId') amenityId: string
  ) {
    const allAmenityFeatures = await this.amenityService.getAmenityFeatures(propertyId, amenityId);
    return { status: 200, data: allAmenityFeatures };
  }

  @Get('/features')
  async getAllFeatures(@Request() req: any) {
    const user = req.user;
    const allFeatures = await this.amenityService.getAllFeatures(user);
    return { status: 200, data: allFeatures };
  }

  @Post(':amenityId/feature')
  async addAmenityFeature(
    @Param('amenityId') amenityId: string,
    @Body() featureData: any,
    @Request() req: any
  ) {
    const user = req.user;
    const amenityFeatures = await this.amenityService.addFeatureToAmenity(user, amenityId, featureData);
    return { status: 200, data: amenityFeatures };
  }
  
  @Delete(':amenityId/:featureId')
  async removeAmenityFeature(
    @Param('amenityId') amenityId: string,
    @Param('featureId') featureId: string
  ) {
    const amenityFeatures = await this.amenityService.removeFeatureFromAmenity(amenityId, featureId);
    return { status: 200, data: amenityFeatures };
  }
}
