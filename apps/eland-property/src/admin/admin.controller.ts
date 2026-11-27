import { Body, Controller, Delete, Get, Post, Put, Request, UseGuards} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { Preferences } from './entities/preferences.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // create preference for a user
  @Post('preferences')
    async createPreference(
      @Request() req: any,
      @Body() preferenceData: Preferences) {
    const ownerId = req.user?.ownerId;
    const userId = req.user?.id;
    return this.adminService.createPreference(preferenceData, ownerId, userId);
  }

  // update preference for a user
  @Put('preferences')
  async updatePreference(
    @Request() req: any,
    @Body() preferenceData: Preferences
  ) {
    const ownerId = req.user?.ownerId;
    const userId = req.user?.id;
    return this.adminService.updatePreference(preferenceData, ownerId, userId);
  } 

  // get preference for a user
  @Get('preferences')
  async getPreference(
    @Request() req: any
  ) {
    const ownerId = req.user?.ownerId;
    return this.adminService.getPreferenceByUserId(ownerId);
  }

  @Get('currencies')
  async getCurrencies(
    @Request() req: any
  ) {
    return this.adminService.getCurrencies();
  }
}
