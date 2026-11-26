import { BadRequestException, Body, Controller, DefaultValuePipe, Delete, Get, Header, Param, ParseBoolPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { PossessionService } from './possession.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';

@Controller('possession')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class PossessionController {
  constructor(private readonly possessionService: PossessionService) {}

  @Post()
  async addPossession(
    @Req() request: any,
    @Body() data: any
  ) {
    const { user } = request;
    return this.possessionService.addNewPossession(user, data);
  }

  @Put(':possessionId')
  async updatePossession(
    @Req() request: any,
    @Param('possessionId') possessionId: string,
    @Body() data: any
  ) {
    const { user } = request;
    return this.possessionService.updatePossession(user, possessionId, data);
  }

  @Delete(':possessionId')
  async removePossession(
    @Req() request: any,
    @Param('possessionId') possessionId: string
  ) {
    const { user } = request;
    return this.possessionService.removePossession(user, possessionId);
  }

  @Get('property/:propertyId')
  @Header('Cache-Control', 'no-store')
  async getPropertyPossessions(
    @Req() request: any,
    @Param('propertyId') propertyId: string,
    @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean
  ) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }

    const { user } = request;
    return this.possessionService.findPropertyPossessions(user, propertyId, showHiddenAssets);
  }

  @Get(':possessionId')
  async getPossession(@Param('possessionId') possessionId: string) {
    if (!possessionId) {
      throw new BadRequestException('Possession ID is required');
    }

    return this.possessionService.findPossession(possessionId);
  }
}
