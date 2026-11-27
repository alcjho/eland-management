import { BadRequestException, Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseBoolPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { BedroomService } from './bedroom.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';

@Controller('bedroom')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class BedroomController {
  constructor(private readonly bedroomService: BedroomService) {}

  @Put(':bedroomId')
  async updatePropertyBedroom(
    @Param('bedroomId') bedroomId: string,
    @Body() data: any
  ) {
    if(!data.propertyId)
      throw new BadRequestException("PropertyId is missing");

    return this.bedroomService.updateBedroom(bedroomId, data.propertyId, data);
  }

  // Add endpoint to list bedrooms for a specific property
  @Get('property/:propertyId')
  async getPropertyBedrooms(
    @Param('propertyId') propertyId: string,
    @Query('offset') offset: number = 0,
    @Query('limit') limit: number = 100,
    @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean
  ) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }
    return this.bedroomService.findAllBedrooms(propertyId, offset, limit, showHiddenAssets);
  }

  @Post()
  async addPropertyBedroom( 
    @Body() data: any)
  {
     if(!data.propertyId)
      throw new BadRequestException("PropertyId is missing");
    
    return this.bedroomService.addNewBedroom({ ...data, propertyId: data.propertyId });
  }

  @Delete(':bedroomId')
  async deletePropertyBedroom(
    @Param('bedroomId') bedroomId: string
  ){
    return this.bedroomService.removeBedroom(bedroomId);
  }
}
