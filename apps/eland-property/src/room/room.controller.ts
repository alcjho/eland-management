import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseBoolPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { RoomService } from './room.service';

@Controller('room')
@UseGuards(JwtAuthGuard, AbilitiesGuard)
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  async addRoom(@Req() request: any, @Body() data: any) {
    return this.roomService.addNewRoom(request.user, data);
  }

  @Put(':roomId')
  async updateRoom(@Req() request: any, @Param('roomId') roomId: string, @Body() data: any) {
    return this.roomService.updateRoom(request.user, roomId, data);
  }

  @Delete(':roomId')
  async removeRoom(@Req() request: any, @Param('roomId') roomId: string) {
    return this.roomService.removeRoom(request.user, roomId);
  }

  @Get('property/:propertyId')
  async getPropertyRooms(
    @Req() request: any,
    @Param('propertyId') propertyId: string,
    @Query('showHiddenAssets', new DefaultValuePipe(false), ParseBoolPipe) showHiddenAssets: boolean,
  ) {
    return this.roomService.findPropertyRooms(request.user, propertyId, showHiddenAssets);
  }

  @Get(':roomId')
  async getRoom(@Param('roomId') roomId: string) {
    return this.roomService.findRoom(roomId);
  }
}
