import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getEnvPath } from '@eland-property/utilities';

// Modules
import { ElandLocationModule } from '@eland-location/eland-location.module';
import { ElandLeaseModule } from '@eland-lease/eland-lease.module';
import { ElandBillingModule } from '@eland-billing/eland-billing.module';
import { ElandTenantModule } from '@eland-tenant/eland-tenant.module';

// centralized TypeORM entities array for easy maintenance
import { TYPE_ORM_FOR_FEATURES } from '@eland-property/type-orm-entities';
import { LodgeModule } from '@eland-property/lodge/lodge.module';
import { BedroomModule } from '@eland-property/bedroom/bedroom.module';
import { AmenityModule } from '@eland-property/amenity/amenity.module';
import { ParkingModule } from '@eland-property/parking/parking.module';
import { PossessionModule } from '@eland-property/possession/possession.module';
import { StorageModule } from '@eland-property/storage/storage.module';
import { AdminModule } from '@eland-property/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ 
      envFilePath: [ getEnvPath("eland-property"), getEnvPath() ]
    }),
    TypeOrmModule.forFeature(TYPE_ORM_FOR_FEATURES),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST'),
          port: configService.get<number>('DB_PORT'),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_NAME'),
          entities: TYPE_ORM_FOR_FEATURES,
          synchronize: configService.get<boolean>('DB_SYNCHRONIZE') ?? false,
          logging: configService.get<boolean>('DB_LOGGING') ?? false,
        };
      },
      inject: [ConfigService],
    }),
    
    ElandLocationModule,
    ElandTenantModule,
    ElandLeaseModule,
    ElandBillingModule,
    LodgeModule,
    BedroomModule,
    AmenityModule,
    ParkingModule,
    PossessionModule,
    StorageModule,
    AdminModule
  ],
  providers: [],
  controllers: [],
})
export class DatabaseModule {}