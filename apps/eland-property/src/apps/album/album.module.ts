import { Logger, Module } from '@nestjs/common';
import { AlbumService } from './album.service';
import { AlbumController } from './album.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Album } from './entities/album.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getEnvPath } from '@eland-property/utilities';
import { AbilityFactory } from '@eland-property/ability.factory';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';
import { DocumentCategory } from './entities/document-category.entity';
import { ProtectedDocument } from './entities/protected-document.entity';
import { ResourceAlbum } from './entities/resource-album.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Album, DocumentCategory, ProtectedDocument, ResourceAlbum]),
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
  controllers: [AlbumController],
  providers: [AlbumService, AbilityFactory, AbilitiesGuard, Logger],
})
export class AlbumModule {}
