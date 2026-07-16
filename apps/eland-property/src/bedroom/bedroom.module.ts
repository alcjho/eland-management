import { Logger, Module } from '@nestjs/common';
import { BedroomService } from './bedroom.service';
import { BedroomController } from './bedroom.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bedroom } from '@eland-property/entities/bedroom.entity';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getEnvPath } from '@eland-property/utilities';
import { AbilityFactory } from '@eland-property/ability.factory';
import { ElandLocationModule } from '@eland-property/apps/eland-location';
import { Property } from '@eland-property/entities/property.entity';

@Module({
  imports: [
    ElandLocationModule,
    TypeOrmModule.forFeature([Bedroom, Property]),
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
  controllers: [BedroomController],
  providers: [BedroomService, Logger, AbilityFactory],
})
export class BedroomModule {}
