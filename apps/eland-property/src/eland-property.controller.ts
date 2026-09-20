import { Controller, Get, Post, Put, Delete, Logger, Param, Body, Query, Request, BadRequestException, UseGuards, ValidationPipe } from '@nestjs/common';
import { ElandPropertyService } from './eland-property.service';
import { Action } from './ability.factory';
import { CheckAbilities } from './decorators/check-abilities.decorator';
import { Property } from './entities/property.entity';
import { AbilitiesGuard } from './guards/abilities.guard';
import { JwtAuthGuard } from './guards/jwt.guard';
import { AssetsService } from '@eland-property/assets/assets.service';

@Controller()
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class ElandPropertyController {
  constructor(
    private readonly elandPropertyService: ElandPropertyService,
    private readonly AssetsService: AssetsService,
    private readonly logger: Logger,
  ) {}

  // ============ PROPERTY ENDPOINTS ============

  @Post('property')
  @CheckAbilities({ action: Action.Create, subject: Property })
  async addProperty(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) data: any) {
    return this.elandPropertyService.addNewProperty(data);
  }

  @Put('property/:id')
  @CheckAbilities({ action: Action.Update, subject: Property })
  async updateProperty(@Param('id') id: string, @Body() data: any) {
    if (!id) {
      throw new BadRequestException('Property ID is required');
    }
    return this.elandPropertyService.updateProperty(id, data);
  }

  @Delete('property/:id')
  @CheckAbilities({ action: Action.Delete, subject: Property })
  async removeProperty(@Param('id') propertyId: string) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }
    return this.elandPropertyService.removeProperty(propertyId);
  }

  @Get('properties')
  @CheckAbilities({ action: Action.Read, subject: Property })
  async listProperties(@Request() req: any) {
    const userId = req.user?.ownerId;
    return this.elandPropertyService.listMyProperties(userId);
  }

  @Get('property/recent/:limit')
  @CheckAbilities({ action: Action.Read, subject: Property })
  async getRecentProperties(@Request() req: any, @Param('limit') limit?: number) {
    const userId = req.user?.ownerId;
    return this.elandPropertyService.getMostRecentProperties(userId, limit);
  }

  @Put('property/:propertyId/:locationId')
  async attachLocationToProperty(
    @Param('propertyId') propertyId: string,
    @Param('locationId') locationId: string
  ) {
    if (!propertyId || !locationId) {
      throw new BadRequestException('Property ID and Location ID are required');
    }
    return this.elandPropertyService.attachLocationToProperty(propertyId, locationId);
  }

  @Get('property/:id')
  async getProperty(@Param('id') propertyId: string) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }
    return this.elandPropertyService.getProperty(propertyId);
  }

  @Get('assets')
  getAllUserAssets(@Request() request: any) {
    const userId = request.user?.ownerId;
    console.log('Fetching assets for user:', userId);
    if (!userId) {
      throw new BadRequestException('User ID is required to fetch assets');
    }
    return this.AssetsService.getUserAssets(userId);
  }

  // Get number of items per asset type for a user
  @Get('property/assets/count')
  getAssetCounts(@Request() request: any) {
    const userId = request.user?.ownerId;
    if (!userId) {
      throw new BadRequestException('User ID is required to fetch asset counts');
    }
    return this.AssetsService.getAssetCounts(userId);
  }
}
