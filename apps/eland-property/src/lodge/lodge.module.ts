import { Module } from '@nestjs/common';
import { LodgeService } from './lodge.service';
import { LodgeController } from './lodge.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { Property } from '@eland-property/entities/property.entity';
import { Album } from '@eland-album/entities/album.entity';
import { ElandLocationModule } from '@eland-location/eland-location.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getEnvPath } from '@eland-property/utilities';
import { AbilityFactory } from '@eland-property/ability.factory';
import { Possession } from '@eland-property/entities/possession.entity';
import { ResourceAlbum } from '@eland-property/apps/album/entities/resource-album.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lodge, Property, Album, ResourceAlbum, Possession]),
    ElandLocationModule,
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
  ],
  controllers: [LodgeController],
  providers: [LodgeService, Logger, AbilityFactory],
})
export class LodgeModule {}
