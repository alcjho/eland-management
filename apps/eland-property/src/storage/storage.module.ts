import { Logger, Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElandLocationModule } from '@eland-property/apps/eland-location';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getEnvPath } from '@eland-property/utilities';
import { AbilityFactory } from '@eland-property/ability.factory';
import { StorageUnit } from '@eland-property/entities/storage.entity';
import { Property } from '@eland-property/entities/property.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([StorageUnit, Property]),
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
  controllers: [StorageController],
  providers: [StorageService, Logger, AbilityFactory],
  exports: [StorageService],
})
export class StorageModule {}
