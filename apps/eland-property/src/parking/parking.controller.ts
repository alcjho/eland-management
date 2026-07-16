import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ParkingService } from './parking.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { userInfo } from 'os';

@Controller('parking')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  // Create method getPropertyParkings
  @Get('property/:propertyId')
  async getPropertyParkings(
    @Param('propertyId') propertyId: string
  ) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }
    
    return this.parkingService.getPropertyParkings(propertyId);
  }

  @Post()
  async addParking(
    @Body() data: any,
    @Req() request: any
  ){
    const user = request.user;
    return this.parkingService.addNewParking(user,{ ...data });
  }

  @Put(':parkingId')
  async updatePropertyParking(
    @Param('propertyId') propertyId: string,
    @Param('parkingId') parkingId: string,
    @Body() data: any
  ) {
    return this.parkingService.updateParking(parkingId, data);
  }

  @Delete(':parkingId')
  async removePropertyParking(
    @Param('parkingId') parkingId: string
  ) {
    if (!parkingId) {
      throw new BadRequestException('Parking ID is required');
    }
    return this.parkingService.removeParking(parkingId);
  }

  @Get(':parkingId')
  async getParking(
    @Param('propertyId') propertyId: string,
    @Param('parkingId') parkingId: string
  ) {
    if (!parkingId) {
      throw new BadRequestException('Parking ID is required');
    }
    return this.parkingService.findParking(parkingId);
  }

  // @Get('property/:propertyId')
  // async getAllParking(@Param('propertyId') propertyId: string) {
  //   if (!propertyId) {
  //     throw new BadRequestException('Property ID is required');
  //   }
  //   return this.parkingService.findAllParkings(propertyId);
  // }

  @Get('lodge/:lodgeId')
  async getLodgeParkings(
    @Param('lodgeId') lodgeId: string
  ) {
    if (!lodgeId) {
      throw new BadRequestException('Lodge ID is required');
    }
    return this.parkingService.findLodgeParkings(lodgeId);
  }
}
