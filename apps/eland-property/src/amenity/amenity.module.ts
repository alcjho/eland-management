import { Logger, Module } from '@nestjs/common';
import { AmenityService } from './amenity.service';
import { AmenityController } from './amenity.controller';
import { AbilityFactory } from '@eland-property/ability.factory';
import { getEnvPath } from '@eland-property/utilities';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Amenity } from '@eland-property/entities/amenity.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { Feature } from '@eland-property/entities/feature.entity';
import { AmenityFeature } from '@eland-property/entities/amenity-features.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Amenity, Feature, AmenityFeature]),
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
  controllers: [AmenityController],
  providers: [AmenityService, Logger, AbilityFactory],
})
export class AmenityModule {}
