import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AbilityFactory } from '@eland-property/ability.factory';
import { Property } from '@eland-property/entities/property.entity';
import { Possession } from '@eland-property/entities/possession.entity';
import { getEnvPath } from '@eland-property/utilities';
import { PossessionController } from './possession.controller';
import { PossessionService } from './possession.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Possession, Property]),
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
      envFilePath: [getEnvPath('eland-property'), getEnvPath()]
    })
  ],
  controllers: [PossessionController],
  providers: [PossessionService, Logger, AbilityFactory]
})
export class PossessionModule {}
