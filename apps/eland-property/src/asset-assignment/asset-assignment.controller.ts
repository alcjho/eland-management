import { Body, Controller, Get, Header, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { AssignAssetsDto } from '../dto/assign-assets.dto';
import { AssetAssignmentService } from './asset-assignment.service';

@Controller('asset')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class AssetAssignmentController {
  constructor(private readonly assetAssignmentService: AssetAssignmentService) {}

  @Get(':assetType/:assetId')
  getAsset(
    @Req() request: any,
    @Param('assetType') assetType: string,
    @Param('assetId') assetId: string,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.assetAssignmentService.getAsset(request.user, assetType, assetId, propertyId);
  }

  @Get(':assetType/:assetId/children/:childType')
  @Header('Cache-Control', 'no-store')
  getChildren(
    @Req() request: any,
    @Param('assetType') assetType: string,
    @Param('assetId') assetId: string,
    @Param('childType') childType: string,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.assetAssignmentService.getChildren(request.user, assetType, assetId, childType, propertyId);
  }

  @Get(':assetType/:assetId/children/:childType/available')
  @Header('Cache-Control', 'no-store')
  getAvailableChildren(
    @Req() request: any,
    @Param('assetType') assetType: string,
    @Param('assetId') assetId: string,
    @Param('childType') childType: string,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.assetAssignmentService.getAvailableChildren(request.user, assetType, assetId, childType, propertyId);
  }

  @Post(':assetType/:assetId/children/:childType/assign')
  assignChildren(
    @Req() request: any,
    @Param('assetType') assetType: string,
    @Param('assetId') assetId: string,
    @Param('childType') childType: string,
    @Body() data: AssignAssetsDto,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.assetAssignmentService.assignChildren(
      request.user,
      assetType,
      assetId,
      childType,
      data.assetIds,
      propertyId,
    );
  }

  @Post(':assetType/:assetId/children/:childType/remove')
  removeChildren(
    @Req() request: any,
    @Param('assetType') assetType: string,
    @Param('assetId') assetId: string,
    @Param('childType') childType: string,
    @Body() data: AssignAssetsDto,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.assetAssignmentService.removeChildren(
      request.user,
      assetType,
      assetId,
      childType,
      data.assetIds,
      propertyId,
    );
  }
}
