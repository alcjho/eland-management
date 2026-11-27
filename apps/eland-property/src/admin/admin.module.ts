import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { Preferences } from './entities/preferences.entity';
import { Currencies } from './entities/currencies.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Preferences, Currencies])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
