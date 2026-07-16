import { Logger, Module } from '@nestjs/common';
import { ParkingService } from './parking.service';
import { ParkingController } from './parking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Parking } from '@eland-property/entities/parking.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getEnvPath } from '@eland-property/utilities';
import { AbilityFactory } from '@eland-property/ability.factory';
import { ElandLocationModule } from '@eland-property/apps/eland-location';
import { Property } from '@eland-property/entities/property.entity';
import { Lodge } from '@eland-property/entities/lodge.entity';

@Module({
  imports: [
    ElandLocationModule,
    TypeOrmModule.forFeature([Parking, Property, Lodge]),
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
  controllers: [ParkingController],
  providers: [ParkingService, Logger, AbilityFactory],
})
export class ParkingModule {}
