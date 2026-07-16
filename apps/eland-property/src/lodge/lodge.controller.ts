import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Put, UseGuards, Req } from '@nestjs/common';
import { LodgeService } from './lodge.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { CheckAbilities } from '@eland-property/decorators/check-abilities.decorator';
import { Action } from '@eland-property/ability.factory';
import { Lodge } from '@eland-property/entities/lodge.entity';

@Controller('lodge')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class LodgeController {
  constructor(private readonly lodgeService: LodgeService) {}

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
    async getPropertyLodges(@Param('propertyId') propertyId: string) {
      if (!propertyId) {
        throw new BadRequestException('Property ID is required');
      }
      return this.lodgeService.findAllLodges(propertyId);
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

    @Post(':lodgeId/possession')
    async addPossession(
      @Param('lodgeId') lodgeId: string,
      @Body() data: any,
      @Req() request: any
    ){
      const { user } = request;
      return this.lodgeService.addLodgePossession(user, { ...data, assetId: lodgeId });
    }

    @Delete(':lodgeId/possession/:possessionId')
    async RemovePossession(
      @Param('lodgeId') lodgeId: string,
      @Param('possessionId') possessionId: string,
    ){
      return this.lodgeService.removeLodgePossession(lodgeId, possessionId);
    }

    @Get(':lodgeId/possessions')
    async getLodgePossessions(
      @Param('lodgeId') lodgeId: string
    ){
      return this.lodgeService.getLodgePossession(lodgeId);
    }
}
