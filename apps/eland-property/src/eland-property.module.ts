import { Module } from '@nestjs/common';
import { ElandPropertyController } from '@eland-property/eland-property.controller';
import { ElandPropertyService } from '@eland-property/eland-property.service';
import { DatabaseModule } from '@eland-library/database.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElandMailModule } from '@eland-library/eland-mail.module';
import { getEnvPath } from '@eland-property/utilities';
import { HttpModule } from '@nestjs/axios';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ElandLocationModule } from '@eland-location/eland-location.module';

// Services & Strategies
import { ParkingService } from'@eland-property/parking/parking.service';
import { LodgeService } from '@eland-property/lodge/lodge.service';
import { Logger } from '@nestjs/common';
import { JwtStrategy } from '@eland-property/strategies/jwt.strategy';
import { AbilityFactory } from '@eland-property/ability.factory';
import { BedroomService } from '@eland-property/bedroom/bedroom.service';
import { ElandLocationService } from '@eland-location/services';
import { AmenityService } from '@eland-property/amenity/amenity.service';
import { StorageModule } from './storage/storage.module';
import { AlbumModule } from '@eland-album/album.module';
import { TYPE_ORM_FOR_FEATURES } from './type-orm-entities';
import { AssetsService } from './assets/assets.service';
import { LodgeSubscriber } from './lodge/lodge.subscriber';
import { StorageSubscriber } from './storage/storage.subscriber';
import { ParkingSubscriber } from './parking/parking.subscriber';

@Module({
  imports: [
    DatabaseModule,
    ElandMailModule,
    HttpModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET') || 'your-secret-key',
        signOptions: { expiresIn: '45m' }
      }),
      inject: [ConfigService]
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [ getEnvPath("eland-property"), getEnvPath() ]
    }),
    TypeOrmModule.forFeature([
      ...TYPE_ORM_FOR_FEATURES
    ]),
    ElandLocationModule,
    StorageModule,
    AlbumModule
  ],
  controllers: [ElandPropertyController],
  providers: [
    ElandPropertyService, 
    ElandLocationService,
    ParkingService,
    BedroomService,
    LodgeService,
    AmenityService,
    ConfigService,
    Logger,
    JwtStrategy,
    AbilityFactory,
    AssetsService,
    LodgeSubscriber,
    StorageSubscriber,
    ParkingSubscriber,
  ],
  exports: [ElandLocationModule]
})
export class ElandPropertyModule {}
