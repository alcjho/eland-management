import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AbilityFactory } from '@eland-property/ability.factory';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { Property } from '@eland-property/entities/property.entity';
import { Room } from '@eland-property/entities/room.entity';
import { getEnvPath } from '@eland-property/utilities';
import { RoomController } from './room.controller';
import { RoomService } from './room.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Property, Lodge]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET') || 'your-secret-key',
        signOptions: { expiresIn: '45m' },
      }),
      inject: [ConfigService],
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [getEnvPath('eland-property'), getEnvPath()],
    }),
  ],
  controllers: [RoomController],
  providers: [RoomService, Logger, AbilityFactory],
  exports: [RoomService],
})
export class RoomModule {}
